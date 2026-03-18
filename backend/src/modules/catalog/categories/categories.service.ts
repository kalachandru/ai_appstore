import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';
import { DB_POOL } from '../../../database/database.module';
import { ListToolsQueryDto } from '../tools/dto/list-tools-query.dto';
import { AiTool, PaginatedResult } from '../tools/tools.service';

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  parent_id: string | null;
  icon_url: string | null;
  tool_count: number;
  children?: Category[];
  top_tools?: AiTool[];
}

@Injectable()
export class CategoriesService {
  constructor(@Inject(DB_POOL) private readonly db: Pool) {}

  async findAll(): Promise<Category[]> {
    const result = await this.db.query<Category>(
      `SELECT
        c.id, c.slug, c.name, c.description, c.parent_id, c.icon_url,
        COUNT(t.id)::INT AS tool_count
       FROM categories c
       LEFT JOIN ai_tools t ON t.category_id = c.id AND t.is_active = true
       GROUP BY c.id
       ORDER BY c.name ASC`,
    );

    const categories = result.rows;
    return this.buildTree(categories);
  }

  async findBySlug(slug: string): Promise<Category> {
    const catResult = await this.db.query<Category>(
      `SELECT
        c.id, c.slug, c.name, c.description, c.parent_id, c.icon_url,
        COUNT(t.id)::INT AS tool_count
       FROM categories c
       LEFT JOIN ai_tools t ON t.category_id = c.id AND t.is_active = true
       WHERE c.slug = $1
       GROUP BY c.id`,
      [slug],
    );

    if (catResult.rows.length === 0) {
      throw new NotFoundException(`Category with slug '${slug}' not found.`);
    }

    const category = catResult.rows[0];

    const topToolsResult = await this.db.query<AiTool>(
      `SELECT
        t.id, t.slug, t.name, t.tagline, t.logo_url,
        t.pricing_model, t.avg_rating, t.total_reviews, t.ranking_score,
        t.is_verified, t.is_active, t.created_at, t.updated_at
       FROM ai_tools t
       WHERE t.category_id = $1 AND t.is_active = true
       ORDER BY t.ranking_score DESC
       LIMIT 6`,
      [category.id],
    );

    category.top_tools = topToolsResult.rows;
    return category;
  }

  async findTools(slug: string, filters: ListToolsQueryDto): Promise<PaginatedResult<AiTool>> {
    const catResult = await this.db.query<{ id: string }>(
      'SELECT id FROM categories WHERE slug = $1',
      [slug],
    );

    if (catResult.rows.length === 0) {
      throw new NotFoundException(`Category with slug '${slug}' not found.`);
    }

    const categoryId = catResult.rows[0].id;
    const limit = filters.limit ?? 20;
    const params: unknown[] = [categoryId];
    const conditions: string[] = ['t.category_id = $1', 't.is_active = true'];

    if (filters.pricing) {
      params.push(filters.pricing);
      conditions.push(`t.pricing_model = $${params.length}`);
    }

    if (filters.platform) {
      params.push(filters.platform);
      conditions.push(`$${params.length} = ANY(t.platform)`);
    }

    if (filters.tags) {
      const tagSlugs = filters.tags.split(',').map((s) => s.trim());
      params.push(tagSlugs);
      conditions.push(
        `EXISTS (
          SELECT 1 FROM tool_tag_map ttm
          JOIN tool_tags tg ON ttm.tag_id = tg.id
          WHERE ttm.tool_id = t.id AND tg.slug = ANY($${params.length}::text[])
        )`,
      );
    }

    let orderByClause: string;
    switch (filters.sort) {
      case 'rating':
      case 'avg_rating':
        orderByClause = 'ORDER BY t.avg_rating DESC, t.total_reviews DESC';
        break;
      case 'newest':
        orderByClause = 'ORDER BY t.created_at DESC';
        break;
      case 'popularity':
      case 'total_reviews':
        orderByClause = 'ORDER BY t.total_reviews DESC, t.avg_rating DESC';
        break;
      case 'name':
        orderByClause = 'ORDER BY t.name ASC';
        break;
      default:
        orderByClause = 'ORDER BY t.ranking_score DESC';
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;
    const countParams = [...params];

    const countQuery = `
      SELECT COUNT(*) AS total
      FROM ai_tools t
      ${whereClause}
    `;

    params.push(limit);

    let offsetValue = 0;
    if (filters.cursor) {
      try {
        const decoded = JSON.parse(Buffer.from(filters.cursor, 'base64').toString('utf8')) as { offset?: number };
        offsetValue = decoded.offset || 0;
      } catch {
        // ignore invalid cursor
      }
    }

    params.push(offsetValue);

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

  private buildTree(categories: Category[]): Category[] {
    const map = new Map<string, Category>();
    const roots: Category[] = [];

    for (const cat of categories) {
      map.set(cat.id, { ...cat, children: [] });
    }

    for (const cat of map.values()) {
      if (cat.parent_id && map.has(cat.parent_id)) {
        const parent = map.get(cat.parent_id)!;
        if (!parent.children) parent.children = [];
        parent.children.push(cat);
      } else {
        roots.push(cat);
      }
    }

    return roots;
  }
}
