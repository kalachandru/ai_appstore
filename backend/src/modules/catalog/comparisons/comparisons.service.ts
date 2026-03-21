import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';
import { DB_POOL } from '../../../database/database.module';
import { AiService, ToolSummary } from '../../ai/ai.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ComparisonsService {
  constructor(
    @Inject(DB_POOL) private readonly db: Pool,
    private readonly ai: AiService,
  ) {}

  async create(
    toolIds: string[],
    userId: string | null,
  ): Promise<{ id: string; slug: string }> {
    const id = uuidv4();
    const slug = `cmp-${id.split('-')[0]}`;

    await this.db.query(
      `INSERT INTO comparisons (id, user_id, tool_ids, slug, created_at)
       VALUES ($1, $2, $3::uuid[], $4, NOW())`,
      [id, userId, toolIds, slug],
    );

    return { id, slug };
  }

  async findBySlug(slug: string) {
    const result = await this.db.query<{
      id: string;
      slug: string;
      tool_ids: string[];
      created_at: string;
    }>(
      `SELECT id, slug, tool_ids, created_at FROM comparisons WHERE slug = $1`,
      [slug],
    );

    if (result.rows.length === 0) throw new NotFoundException('Comparison not found');

    const { tool_ids } = result.rows[0];

    const toolsResult = await this.db.query(
      `SELECT t.id, t.slug, t.name, t.tagline, t.logo_url, t.pricing_model,
              t.avg_rating, t.total_reviews, t.ranking_score, t.is_verified,
              t.features, t.integrations, t.api_available, t.platforms,
              t.company_name, t.founded_year
       FROM ai_tools t
       WHERE t.id = ANY($1::uuid[]) AND t.is_active = true`,
      [tool_ids],
    );

    // Preserve original order from tool_ids
    const toolMap = new Map(toolsResult.rows.map((t) => [t.id, t]));
    const tools = tool_ids.map((id) => toolMap.get(id)).filter(Boolean);

    return {
      id: result.rows[0].id,
      slug: result.rows[0].slug,
      created_at: result.rows[0].created_at,
      tools,
    };
  }

  async getToolSummaries(toolIds: string[]): Promise<ToolSummary[]> {
    const result = await this.db.query<{
      name: string;
      pricing_model: string;
      avg_rating: string;
      features: string[];
      integrations: string[];
      api_available: boolean;
      tagline: string | null;
    }>(
      `SELECT name, pricing_model, avg_rating, features, integrations, api_available, tagline
       FROM ai_tools
       WHERE id = ANY($1::uuid[]) AND is_active = true`,
      [toolIds],
    );

    return result.rows.map((r) => ({
      name: r.name,
      pricing_model: r.pricing_model,
      avg_rating: parseFloat(r.avg_rating as unknown as string) || 0,
      features: r.features ?? [],
      integrations: r.integrations ?? [],
      api_available: r.api_available,
      tagline: r.tagline,
    }));
  }

  streamClaudeTake(tools: ToolSummary[]) {
    return this.ai.streamComparisonTake(tools);
  }
}
