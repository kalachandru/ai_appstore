import { Injectable, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { DB_POOL } from '../../database/database.module';
import { AiTool, PaginatedResult } from '../catalog/tools/tools.service';
import { CacheService } from '../../cache/cache.service';

export interface SearchQuery {
  q: string;
  category?: string;
  pricing?: string;
  limit?: number;
  offset?: number;
  userId?: string;
}

@Injectable()
export class SearchService {
  constructor(
    @Inject(DB_POOL) private readonly db: Pool,
    private readonly cache: CacheService,
  ) {}

  async search(query: SearchQuery): Promise<PaginatedResult<AiTool>> {
    const limit = query.limit ?? 20;
    const offset = query.offset ?? 0;

    // Build full-text search term + individual word ILIKE fallback
    const words = query.q
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 1);

    const params: unknown[] = [];

    // Full-text query param ($1)
    params.push(query.q);
    // ILIKE pattern for exact phrase ($2)
    params.push(`%${query.q}%`);

    // Individual word ILIKE patterns ($3...$N) for partial match fallback
    const wordParams = words.map((w) => {
      params.push(`%${w}%`);
      return `$${params.length}`;
    });
    const wordCondition = wordParams.length > 0
      ? `(${wordParams.map((p) => `(t.name ILIKE ${p} OR t.tagline ILIKE ${p} OR t.description ILIKE ${p} OR array_to_string(t.features, ' ') ILIKE ${p} OR c.name ILIKE ${p} OR c.description ILIKE ${p})`).join(' OR ')})`
      : 'false';

    const conditions: string[] = [
      `(
        to_tsvector('english', t.name || ' ' || COALESCE(t.tagline,'') || ' ' || t.description || ' ' || COALESCE(array_to_string(t.features, ' '), '')) @@ plainto_tsquery('english', $1)
        OR t.name ILIKE $2 OR t.tagline ILIKE $2 OR t.description ILIKE $2
        OR array_to_string(t.features, ' ') ILIKE $2
        OR array_to_string(t.integrations, ' ') ILIKE $2
        OR c.name ILIKE $2 OR c.description ILIKE $2
        OR EXISTS (
          SELECT 1 FROM tool_tag_map ttm
          JOIN tool_tags tt ON ttm.tag_id = tt.id
          WHERE ttm.tool_id = t.id
            AND (tt.name ILIKE $2 OR tt.slug ILIKE $2
              OR array_to_string(COALESCE(tt.synonyms, ARRAY[]::text[]), ' ') ILIKE $2)
        )
        OR ${wordCondition}
      )`,
      't.is_active = true',
    ];

    if (query.category) {
      params.push(query.category);
      conditions.push(`c.slug = $${params.length}`);
    }

    if (query.pricing) {
      params.push(query.pricing);
      conditions.push(`t.pricing_model = $${params.length}`);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;
    const countParams = [...params];
    params.push(limit);
    params.push(offset);

    const countQuery = `
      SELECT COUNT(*) AS total
      FROM ai_tools t
      LEFT JOIN categories c ON t.category_id = c.id
      ${whereClause}
    `;

    const dataQuery = `
      SELECT
        t.id, t.slug, t.name, t.tagline, t.description,
        t.website_url, t.logo_url, t.pricing_model,
        t.avg_rating, t.total_reviews, t.ranking_score,
        t.is_verified, t.is_active, t.created_at, t.updated_at,
        c.name AS category_name, c.slug AS category_slug
      FROM ai_tools t
      LEFT JOIN categories c ON t.category_id = c.id
      ${whereClause}
      ORDER BY t.ranking_score DESC, t.avg_rating DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const [countResult, dataResult] = await Promise.all([
      this.db.query<{ total: string }>(countQuery, countParams),
      this.db.query<AiTool>(dataQuery, params),
    ]);

    const total = parseInt(countResult.rows[0]?.total || '0', 10);

    // Zero-result fallback: return top-ranked tools so the page is never empty
    if (total === 0 && !query.category && !query.pricing) {
      const fallbackResult = await this.db.query<AiTool>(
        `SELECT
           t.id, t.slug, t.name, t.tagline, t.description,
           t.website_url, t.logo_url, t.pricing_model,
           t.avg_rating, t.total_reviews, t.ranking_score,
           t.is_verified, t.is_active, t.created_at, t.updated_at,
           c.name AS category_name, c.slug AS category_slug
         FROM ai_tools t
         LEFT JOIN categories c ON t.category_id = c.id
         WHERE t.is_active = true
         ORDER BY t.ranking_score DESC
         LIMIT $1`,
        [limit],
      );
      return { data: fallbackResult.rows, total: 0, cursor: null, limit };
    }

    const finalResult = {
      data: dataResult.rows,
      total,
      cursor: null,
      limit,
    };

    // Fire-and-forget: log the search query for analytics
    if (query.q && query.q.trim().length > 1) {
      this.db.query(
        `INSERT INTO search_queries (id, user_id, query_text, results_count, created_at)
         VALUES ($1, $2, $3, $4, NOW())`,
        [uuidv4(), query.userId ?? null, query.q.trim().toLowerCase(), total],
      ).catch(() => null);
    }

    return finalResult;
  }

  async getTrending(limit = 10): Promise<Array<{ query: string; count: number }>> {
    const cacheKey = `trending:searches:${limit}`;
    const cached = await this.cache.get<Array<{ query: string; count: number }>>(cacheKey);
    if (cached) return cached;

    const result = await this.db.query<{ query_text: string; count: string }>(
      `SELECT query_text, COUNT(*) AS count
       FROM search_queries
       WHERE created_at > NOW() - INTERVAL '7 days'
         AND results_count > 0
       GROUP BY query_text
       ORDER BY count DESC
       LIMIT $1`,
      [limit],
    );

    const trending = result.rows.map((r) => ({
      query: r.query_text,
      count: parseInt(r.count, 10),
    }));

    await this.cache.set(cacheKey, trending, 120); // 2 min TTL
    return trending;
  }

  async autocomplete(q: string, limit = 5): Promise<Array<{ id: string; name: string; slug: string; logo_url: string | null }>> {
    const result = await this.db.query<{ id: string; name: string; slug: string; logo_url: string | null }>(
      `SELECT id, name, slug, logo_url
       FROM ai_tools
       WHERE name ILIKE $1 AND is_active = true
       ORDER BY ranking_score DESC
       LIMIT $2`,
      [`${q}%`, limit],
    );

    return result.rows;
  }
}
