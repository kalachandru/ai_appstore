import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { DB_POOL } from '../../../database/database.module';
import { ListToolsQueryDto } from './dto/list-tools-query.dto';
import { CreateReviewDto } from './dto/create-review.dto';

export interface AiTool {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  website_url: string | null;
  logo_url: string | null;
  screenshot_urls: string[] | null;
  pricing_model: string | null;
  pricing_details: Record<string, unknown> | null;
  platforms: string[] | null;
  category_id: string | null;
  category_name: string | null;
  category_slug: string | null;
  ranking_score: number;
  avg_rating: number;
  total_reviews: number;
  is_verified: boolean;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  tags?: ToolTag[];
}

export interface ToolTag {
  id: string;
  name: string;
  slug: string;
}

export interface ToolReview {
  id: string;
  tool_id: string;
  user_id: string;
  user_display_name: string | null;
  rating: number;
  title: string | null;
  body: string | null;
  created_at: Date;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  cursor: string | null;
  limit: number;
}

@Injectable()
export class ToolsService {
  private readonly logger = new Logger(ToolsService.name);

  constructor(@Inject(DB_POOL) private readonly db: Pool) {}

  async findAll(filters: ListToolsQueryDto): Promise<PaginatedResult<AiTool>> {
    const limit = filters.limit ?? 20;
    const params: unknown[] = [];
    const conditions: string[] = ['t.is_active = true'];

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
      conditions.push(`$${params.length} = ANY(t.platforms)`);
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

    if (filters.cursor) {
      try {
        const cursorData = JSON.parse(Buffer.from(filters.cursor, 'base64').toString('utf8')) as {
          ranking_score?: number;
          created_at?: string;
          id?: string;
        };

        if (filters.sort === 'ranking' || !filters.sort) {
          params.push(cursorData.ranking_score);
          params.push(cursorData.id);
          conditions.push(
            `(t.ranking_score < $${params.length - 1} OR (t.ranking_score = $${params.length - 1} AND t.id > $${params.length}))`,
          );
        } else if (filters.sort === 'newest') {
          params.push(cursorData.created_at);
          conditions.push(`t.created_at < $${params.length}`);
        }
      } catch {
        this.logger.warn('Invalid cursor provided, ignoring pagination cursor.');
      }
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    let orderByClause: string;
    switch (filters.sort) {
      case 'rating':
      case 'avg_rating':
        orderByClause = 'ORDER BY t.avg_rating DESC, t.total_reviews DESC, t.id ASC';
        break;
      case 'newest':
        orderByClause = 'ORDER BY t.created_at DESC, t.id ASC';
        break;
      case 'popularity':
      case 'total_reviews':
        orderByClause = 'ORDER BY t.total_reviews DESC, t.avg_rating DESC, t.id ASC';
        break;
      case 'name':
        orderByClause = 'ORDER BY t.name ASC, t.id ASC';
        break;
      case '-name':
        orderByClause = 'ORDER BY t.name DESC, t.id ASC';
        break;
      default:
        orderByClause = 'ORDER BY t.ranking_score DESC, t.id ASC';
    }

    const countParams = [...params];
    const countQuery = `
      SELECT COUNT(*) AS total
      FROM ai_tools t
      LEFT JOIN categories c ON t.category_id = c.id
      ${whereClause}
    `;

    params.push(limit + 1);
    const dataQuery = `
      SELECT
        t.id, t.slug, t.name, t.tagline, t.description,
        t.website_url, t.logo_url, t.screenshot_urls,
        t.pricing_model, t.pricing_details, t.platforms,
        t.category_id, t.ranking_score, t.avg_rating, t.total_reviews,
        t.is_verified, t.is_active, t.created_at, t.updated_at,
        c.name AS category_name, c.slug AS category_slug
      FROM ai_tools t
      LEFT JOIN categories c ON t.category_id = c.id
      ${whereClause}
      ${orderByClause}
      LIMIT $${params.length}
    `;

    const [countResult, dataResult] = await Promise.all([
      this.db.query<{ total: string }>(countQuery, countParams),
      this.db.query<AiTool>(dataQuery, params),
    ]);

    const total = parseInt(countResult.rows[0]?.total || '0', 10);
    const rows = dataResult.rows;

    let nextCursor: string | null = null;
    let data: AiTool[];

    if (rows.length > limit) {
      data = rows.slice(0, limit);
      const lastItem = data[data.length - 1];
      const cursorData = {
        ranking_score: lastItem.ranking_score,
        created_at: lastItem.created_at,
        id: lastItem.id,
      };
      nextCursor = Buffer.from(JSON.stringify(cursorData)).toString('base64');
    } else {
      data = rows;
    }

    return { data, total, cursor: nextCursor, limit };
  }

  async findBySlug(slug: string): Promise<AiTool> {
    const toolResult = await this.db.query<AiTool>(
      `SELECT
        t.id, t.slug, t.name, t.tagline, t.description,
        t.website_url, t.logo_url, t.screenshot_urls,
        t.pricing_model, t.pricing_details, t.platforms,
        t.features, t.integrations, t.tags,
        t.api_available, t.company_name, t.founded_year,
        t.category_id, t.ranking_score, t.avg_rating, t.total_reviews,
        t.is_verified, t.is_active, t.created_at, t.updated_at,
        c.name AS category_name, c.slug AS category_slug
       FROM ai_tools t
       LEFT JOIN categories c ON t.category_id = c.id
       WHERE t.slug = $1 AND t.is_active = true`,
      [slug],
    );

    if (toolResult.rows.length === 0) {
      throw new NotFoundException(`Tool with slug '${slug}' not found.`);
    }

    const tool = toolResult.rows[0];

    const tagsResult = await this.db.query<ToolTag>(
      `SELECT tg.id, tg.name, tg.slug
       FROM tool_tags tg
       JOIN tool_tag_map ttm ON tg.id = ttm.tag_id
       WHERE ttm.tool_id = $1
       ORDER BY tg.name ASC`,
      [tool.id],
    );

    tool.tags = tagsResult.rows;
    return tool;
  }

  async findReviews(
    toolSlug: string,
    sort: 'newest' | 'highest' | 'lowest' = 'newest',
    limit = 20,
    offset = 0,
  ): Promise<{
    reviews: ToolReview[];
    total: number;
    avg_rating: number;
    rating_distribution: Record<string, number>;
  }> {
    const toolResult = await this.db.query<{ id: string }>(
      'SELECT id FROM ai_tools WHERE slug = $1 AND is_active = true',
      [toolSlug],
    );

    if (toolResult.rows.length === 0) {
      throw new NotFoundException(`Tool with slug '${toolSlug}' not found.`);
    }

    const toolId = toolResult.rows[0].id;

    let orderBy: string;
    switch (sort) {
      case 'highest':
        orderBy = 'r.rating DESC, r.created_at DESC';
        break;
      case 'lowest':
        orderBy = 'r.rating ASC, r.created_at DESC';
        break;
      default:
        orderBy = 'r.created_at DESC';
    }

    const [countResult, dataResult, distResult] = await Promise.all([
      this.db.query<{ total: string }>(
        'SELECT COUNT(*) AS total FROM reviews r WHERE r.tool_id = $1',
        [toolId],
      ),
      this.db.query<ToolReview & { display_name: string }>(
        `SELECT
          r.id, r.tool_id, r.user_id, r.rating, r.title, r.body, r.created_at,
          r.helpful_count,
          u.display_name
         FROM reviews r
         JOIN users u ON r.user_id = u.id
         WHERE r.tool_id = $1
         ORDER BY ${orderBy}
         LIMIT $2 OFFSET $3`,
        [toolId, limit, offset],
      ),
      this.db.query<{ rating: string; count: string }>(
        `SELECT rating::text, COUNT(*)::text AS count FROM reviews WHERE tool_id = $1 GROUP BY rating`,
        [toolId],
      ),
    ]);

    const total = parseInt(countResult.rows[0]?.total || '0', 10);
    const rating_distribution: Record<string, number> = {};
    let ratingSum = 0;
    for (const row of distResult.rows) {
      rating_distribution[row.rating] = parseInt(row.count, 10);
      ratingSum += parseInt(row.rating, 10) * parseInt(row.count, 10);
    }
    const avg_rating = total > 0 ? parseFloat((ratingSum / total).toFixed(2)) : 0;

    return {
      reviews: dataResult.rows,
      total,
      avg_rating,
      rating_distribution,
    };
  }

  async submitReview(
    toolSlug: string,
    userId: string,
    dto: CreateReviewDto,
  ): Promise<ToolReview> {
    const toolResult = await this.db.query<{ id: string }>(
      'SELECT id FROM ai_tools WHERE slug = $1 AND is_active = true',
      [toolSlug],
    );

    if (toolResult.rows.length === 0) {
      throw new NotFoundException(`Tool with slug '${toolSlug}' not found.`);
    }

    const toolId = toolResult.rows[0].id;

    const existing = await this.db.query<{ id: string }>(
      'SELECT id FROM reviews WHERE tool_id = $1 AND user_id = $2',
      [toolId, userId],
    );

    if (existing.rows.length > 0) {
      throw new ConflictException('You have already submitted a review for this tool.');
    }

    const reviewId = uuidv4();
    const insertResult = await this.db.query<ToolReview>(
      `INSERT INTO reviews (id, tool_id, user_id, rating, title, body, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       RETURNING id, tool_id, user_id, rating, title, body, created_at`,
      [reviewId, toolId, userId, dto.rating, dto.title || null, dto.body || null],
    );

    // Update aggregate rating on the tool
    await this.db.query(
      `UPDATE ai_tools
       SET
         avg_rating = (SELECT AVG(rating)::NUMERIC(3,2) FROM reviews WHERE tool_id = $1),
         total_reviews = (SELECT COUNT(*) FROM reviews WHERE tool_id = $1),
         updated_at = NOW()
       WHERE id = $1`,
      [toolId],
    );

    return insertResult.rows[0];
  }

  async markReviewHelpful(reviewId: string): Promise<{ helpful_count: number }> {
    const result = await this.db.query<{ helpful_count: number }>(
      `UPDATE reviews SET helpful_count = helpful_count + 1
       WHERE id = $1
       RETURNING helpful_count`,
      [reviewId],
    );

    if (result.rows.length === 0) {
      throw new NotFoundException('Review not found.');
    }

    return { helpful_count: result.rows[0].helpful_count };
  }

  async findAlternatives(slug: string): Promise<{ tools: AiTool[] }> {
    const toolResult = await this.db.query<{ id: string; category_id: string }>(
      'SELECT id, category_id FROM ai_tools WHERE slug = $1 AND is_active = true',
      [slug],
    );

    if (toolResult.rows.length === 0) {
      throw new NotFoundException(`Tool with slug '${slug}' not found.`);
    }

    const { id: toolId, category_id: categoryId } = toolResult.rows[0];

    if (!categoryId) {
      return { tools: [] };
    }

    const result = await this.db.query<AiTool>(
      `SELECT
        t.id, t.slug, t.name, t.tagline, t.logo_url,
        t.pricing_model, t.avg_rating, t.total_reviews, t.ranking_score,
        t.is_verified, t.is_active, t.created_at, t.updated_at,
        c.name AS category_name, c.slug AS category_slug
       FROM ai_tools t
       LEFT JOIN categories c ON t.category_id = c.id
       WHERE t.category_id = $1
         AND t.id != $2
         AND t.is_active = true
       ORDER BY t.ranking_score DESC
       LIMIT 6`,
      [categoryId, toolId],
    );

    return { tools: result.rows };
  }
}
