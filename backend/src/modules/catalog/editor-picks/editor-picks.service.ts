import { Injectable, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { DB_POOL } from '../../../database/database.module';
import { CacheService } from '../../../cache/cache.service';

@Injectable()
export class EditorPicksService {
  constructor(
    @Inject(DB_POOL) private readonly db: Pool,
    private readonly cache: CacheService,
  ) {}

  async findAll(pickType = 'featured', limit = 6) {
    const cacheKey = `editor-picks:${pickType}:${limit}`;
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const result = await this.db.query(
      `SELECT ep.headline, ep.reason, ep.pick_type,
              t.id, t.slug, t.name, t.tagline, t.logo_url,
              t.pricing_model, t.avg_rating, t.total_reviews,
              t.ranking_score, t.is_verified, t.features
       FROM editor_picks ep
       JOIN ai_tools t ON ep.tool_id = t.id
       WHERE ep.is_active = true
         AND t.is_active = true
         AND ep.pick_type = $1
         AND (ep.expires_at IS NULL OR ep.expires_at > NOW())
       ORDER BY ep.display_order ASC
       LIMIT $2`,
      [pickType, limit],
    );

    const picks = result.rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      tagline: row.tagline,
      logo_url: row.logo_url,
      pricing_model: row.pricing_model,
      avg_rating: parseFloat(row.avg_rating) || 0,
      total_reviews: row.total_reviews,
      ranking_score: parseFloat(row.ranking_score) || 0,
      is_verified: row.is_verified,
      features: row.features ?? [],
      is_editor_pick: true,
      editor_pick_headline: row.headline,
      editor_pick_reason: row.reason,
    }));

    await this.cache.set(cacheKey, picks, 600); // 10 min TTL
    return picks;
  }
}
