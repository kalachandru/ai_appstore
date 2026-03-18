import { Injectable, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { DB_POOL } from '../../database/database.module';
import { AiTool } from '../catalog/tools/tools.service';

export interface RecommendationRequest {
  use_case?: string;
  budget?: 'free' | 'freemium' | 'paid' | 'any';
  platforms?: string[];
  category_slug?: string;
  limit?: number;
}

@Injectable()
export class RecommendationService {
  constructor(@Inject(DB_POOL) private readonly db: Pool) {}

  async getRecommendations(request: RecommendationRequest): Promise<AiTool[]> {
    const limit = request.limit ?? 10;
    const params: unknown[] = [];
    const conditions: string[] = ['t.is_active = true'];

    if (request.category_slug) {
      params.push(request.category_slug);
      conditions.push(`c.slug = $${params.length}`);
    }

    if (request.budget && request.budget !== 'any') {
      params.push(request.budget);
      conditions.push(`t.pricing_model = $${params.length}`);
    }

    if (request.platforms && request.platforms.length > 0) {
      params.push(request.platforms);
      conditions.push(`t.platform && $${params.length}::text[]`);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;
    params.push(limit);

    const result = await this.db.query<AiTool>(
      `SELECT
        t.id, t.slug, t.name, t.tagline, t.logo_url,
        t.pricing_model, t.avg_rating, t.total_reviews, t.ranking_score,
        t.is_verified, t.is_active, t.created_at, t.updated_at,
        c.name AS category_name, c.slug AS category_slug
       FROM ai_tools t
       LEFT JOIN categories c ON t.category_id = c.id
       ${whereClause}
       ORDER BY t.ranking_score DESC, t.avg_rating DESC
       LIMIT $${params.length}`,
      params,
    );

    return result.rows;
  }

  async getFeaturedTools(limit = 6): Promise<AiTool[]> {
    const result = await this.db.query<AiTool>(
      `SELECT
        t.id, t.slug, t.name, t.tagline, t.logo_url,
        t.pricing_model, t.avg_rating, t.total_reviews, t.ranking_score,
        t.is_verified, t.is_active, t.created_at, t.updated_at,
        c.name AS category_name, c.slug AS category_slug
       FROM ai_tools t
       LEFT JOIN categories c ON t.category_id = c.id
       WHERE t.is_verified = true AND t.is_active = true
       ORDER BY t.ranking_score DESC
       LIMIT $1`,
      [limit],
    );

    return result.rows;
  }

  async getTrendingTools(limit = 10): Promise<AiTool[]> {
    const result = await this.db.query<AiTool>(
      `SELECT
        t.id, t.slug, t.name, t.tagline, t.logo_url,
        t.pricing_model, t.avg_rating, t.total_reviews, t.ranking_score,
        t.is_verified, t.is_active, t.created_at, t.updated_at,
        c.name AS category_name, c.slug AS category_slug
       FROM ai_tools t
       LEFT JOIN categories c ON t.category_id = c.id
       WHERE t.is_active = true
       ORDER BY t.total_reviews DESC, t.avg_rating DESC, t.ranking_score DESC
       LIMIT $1`,
      [limit],
    );

    return result.rows;
  }
}
