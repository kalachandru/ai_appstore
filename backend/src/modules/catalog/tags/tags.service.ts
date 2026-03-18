import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';
import { DB_POOL } from '../../../database/database.module';
import { ListToolsQueryDto } from '../tools/dto/list-tools-query.dto';
import { AiTool, PaginatedResult } from '../tools/tools.service';

export interface Tag {
  id: string;
  slug: string;
  name: string;
  tool_count: number;
}

@Injectable()
export class TagsService {
  constructor(@Inject(DB_POOL) private readonly db: Pool) {}

  async findAll(): Promise<Tag[]> {
    const result = await this.db.query<Tag>(
      `SELECT
        tg.id, tg.slug, tg.name,
        COUNT(ttm.tool_id)::INT AS tool_count
       FROM tool_tags tg
       LEFT JOIN tool_tag_map ttm ON tg.id = ttm.tag_id
       LEFT JOIN ai_tools t ON ttm.tool_id = t.id AND t.is_active = true
       GROUP BY tg.id
       ORDER BY tool_count DESC, tg.name ASC`,
    );

    return result.rows;
  }

  async findToolsByTag(slug: string, filters: ListToolsQueryDto): Promise<PaginatedResult<AiTool>> {
    const tagResult = await this.db.query<{ id: string }>(
      'SELECT id FROM tool_tags WHERE slug = $1',
      [slug],
    );

    if (tagResult.rows.length === 0) {
      throw new NotFoundException(`Tag with slug '${slug}' not found.`);
    }

    const tagId = tagResult.rows[0].id;
    const limit = filters.limit ?? 20;
    const params: unknown[] = [tagId];
    const conditions: string[] = [
      'EXISTS (SELECT 1 FROM tool_tag_map ttm WHERE ttm.tool_id = t.id AND ttm.tag_id = $1)',
      't.is_active = true',
    ];

    if (filters.category) {
      params.push(filters.category);
      conditions.push(`c.slug = $${params.length}`);
    }

    if (filters.pricing) {
      params.push(filters.pricing);
      conditions.push(`t.pricing_model = $${params.length}`);
    }

    if (filters.platform) {
      params.push(filters.platform);
      conditions.push(`$${params.length} = ANY(t.platform)`);
    }

    let orderByClause: string;
    switch (filters.sort) {
      case 'rating':
        orderByClause = 'ORDER BY t.avg_rating DESC, t.total_reviews DESC';
        break;
      case 'newest':
        orderByClause = 'ORDER BY t.created_at DESC';
        break;
      case 'popularity':
        orderByClause = 'ORDER BY t.total_reviews DESC, t.avg_rating DESC';
        break;
      default:
        orderByClause = 'ORDER BY t.ranking_score DESC';
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;
    const countParams = [...params];

    let offsetValue = 0;
    if (filters.cursor) {
      try {
        const decoded = JSON.parse(Buffer.from(filters.cursor, 'base64').toString('utf8')) as { offset?: number };
        offsetValue = decoded.offset || 0;
      } catch {
        // ignore invalid cursor
      }
    }

    params.push(limit);
    params.push(offsetValue);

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
      ${orderByClause}
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const [countResult, dataResult] = await Promise.all([
      this.db.query<{ total: string }>(countQuery, countParams),
      this.db.query<AiTool>(dataQuery, params),
    ]);

    const total = parseInt(countResult.rows[0]?.total || '0', 10);
    const nextOffset = offsetValue + dataResult.rows.length;
    const nextCursor =
      nextOffset < total
        ? Buffer.from(JSON.stringify({ offset: nextOffset })).toString('base64')
        : null;

    return {
      data: dataResult.rows,
      total,
      cursor: nextCursor,
      limit,
    };
  }
}
