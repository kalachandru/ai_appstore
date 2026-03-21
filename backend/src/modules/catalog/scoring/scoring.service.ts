import { Injectable, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { DB_POOL } from '../../../database/database.module';
import { CacheService } from '../../../cache/cache.service';

@Injectable()
export class ScoringService {
  constructor(
    @Inject(DB_POOL) private readonly db: Pool,
    private readonly cache: CacheService,
  ) {}

  /**
   * Recalculate all scoring fields for every active tool based on real data.
   * Called after review submissions and available as an admin endpoint.
   */
  async recalculateAll(): Promise<{ updated: number }> {
    const result = await this.db.query<{ count: string }>(`
      WITH updated AS (
        UPDATE ai_tools
        SET
          popularity_score = LEAST(100, (total_reviews * 3.0) + (COALESCE(avg_rating, 0) * 8.0)),
          quality_rating    = COALESCE(avg_rating * 20, 50),
          feature_score     = LEAST(100, COALESCE(array_length(features, 1), 0) * 10.0),
          integration_score = LEAST(100, COALESCE(array_length(integrations, 1), 0) * 8.0),
          ranking_score = (
            LEAST(100, (total_reviews * 3.0) + (COALESCE(avg_rating, 0) * 8.0)) * 0.35 +
            COALESCE(avg_rating * 20, 50) * 0.30 +
            LEAST(100, COALESCE(array_length(features, 1), 0) * 10.0) * 0.20 +
            LEAST(100, COALESCE(array_length(integrations, 1), 0) * 8.0) * 0.15
          ) / 100.0,
          updated_at = NOW()
        WHERE is_active = true
        RETURNING id
      )
      SELECT COUNT(*) AS count FROM updated
    `);

    const updated = parseInt(result.rows[0]?.count ?? '0', 10);

    // Bust all tool-related caches after recalculation
    await this.cache.delPattern('tool:*');
    await this.cache.delPattern('featured:*');
    await this.cache.delPattern('trending:*');
    await this.cache.delPattern('editor-picks:*');

    return { updated };
  }
}
