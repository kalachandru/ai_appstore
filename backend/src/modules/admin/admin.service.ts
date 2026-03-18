import {
  Injectable,
  Inject,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Pool } from 'pg';
import { DB_POOL } from '../../database/database.module';
import { v4 as uuidv4 } from 'uuid';
import { TypesenseService } from '../search/typesense.service';
import { CreateToolDto } from './dto/create-tool.dto';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { CreateKeywordDto } from './dto/create-keyword.dto';
import { CreateCategoryDto } from './dto/create-category.dto';

// ─── Internal Interfaces ──────────────────────────────────────────────────────

export interface UpdateToolDto extends Partial<CreateToolDto> {
  is_active?: boolean;
  is_verified?: boolean;
}

export interface UpdateCategoryDto extends Partial<CreateCategoryDto> {}

export interface UpdateWorkflowDto extends Partial<CreateWorkflowDto> {
  is_active?: boolean;
}

// ─── Service ──────────────────────────────────────────────────────────────────

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @Inject(DB_POOL) private readonly db: Pool,
    private readonly typesenseService: TypesenseService,
  ) {}

  // ── Tools ──────────────────────────────────────────────────────────────────

  async createTool(dto: CreateToolDto): Promise<Record<string, unknown>> {
    // Auto-generate slug from name if not provided
    const slug =
      dto.slug ??
      dto.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const id = uuidv4();

    // Compute an initial ranking_score: verified gets +10 boost
    const initialScore = 0.5;

    const result = await this.db.query(
      `INSERT INTO ai_tools (
         id, name, slug, tagline, description, category_id,
         website_url, logo_url, pricing_model, pricing_details,
         features, platforms, integrations, api_available,
         company_name, founded_year, ranking_score, popularity_score,
         avg_rating, total_reviews, is_active, is_verified,
         created_at, updated_at
       ) VALUES (
         $1,$2,$3,$4,$5,$6,
         $7,$8,$9,$10,
         $11,$12,$13,$14,
         $15,$16,$17,0,
         0,0,true,false,
         NOW(),NOW()
       )
       RETURNING *`,
      [
        id, dto.name, slug, dto.tagline ?? null, dto.description, dto.category_id,
        dto.website_url, dto.logo_url ?? null, dto.pricing_model,
        dto.pricing_details ? JSON.stringify(dto.pricing_details) : null,
        dto.features ?? null, dto.platforms ?? null, dto.integrations ?? null,
        dto.api_available ?? false,
        dto.company_name ?? null, dto.founded_year ?? null, initialScore,
      ],
    );

    const tool = result.rows[0];

    // Sync to Typesense (async, non-blocking on failure)
    this.syncToolToTypesense(tool).catch((err) =>
      this.logger.warn(`Typesense sync failed for tool ${id}`, err),
    );

    return tool;
  }

  async updateTool(
    id: string,
    dto: UpdateToolDto,
    adminId?: string,
  ): Promise<Record<string, unknown>> {
    const existing = await this.getToolById(id);

    const setFields: string[] = [];
    const params: unknown[] = [];

    const fieldMap: Array<[keyof UpdateToolDto, string]> = [
      ['name', 'name'],
      ['slug', 'slug'],
      ['tagline', 'tagline'],
      ['description', 'description'],
      ['category_id', 'category_id'],
      ['website_url', 'website_url'],
      ['logo_url', 'logo_url'],
      ['pricing_model', 'pricing_model'],
      ['pricing_details', 'pricing_details'],
      ['features', 'features'],
      ['platforms', 'platforms'],
      ['integrations', 'integrations'],
      ['api_available', 'api_available'],
      ['company_name', 'company_name'],
      ['founded_year', 'founded_year'],
      ['is_active', 'is_active'],
      ['is_verified', 'is_verified'],
    ];

    for (const [dtoKey, dbCol] of fieldMap) {
      if (dto[dtoKey] !== undefined) {
        params.push(
          dtoKey === 'pricing_details' && dto[dtoKey] != null
            ? JSON.stringify(dto[dtoKey])
            : dto[dtoKey],
        );
        setFields.push(`${dbCol} = $${params.length}`);
      }
    }

    if (!setFields.length) return existing;

    params.push(new Date());
    setFields.push(`updated_at = $${params.length}`);
    params.push(id);

    const result = await this.db.query(
      `UPDATE ai_tools SET ${setFields.join(', ')} WHERE id = $${params.length} RETURNING *`,
      params,
    );

    const updated = result.rows[0];

    // Log admin edit
    if (adminId) {
      this.db
        .query(
          `INSERT INTO admin_tool_edits (tool_id, admin_id, changes, created_at)
           VALUES ($1, $2, $3, NOW())`,
          [id, adminId, JSON.stringify(dto)],
        )
        .catch(() => { /* non-critical */ });
    }

    // Sync to Typesense
    this.syncToolToTypesense(updated).catch((err) =>
      this.logger.warn(`Typesense sync failed for tool ${id}`, err),
    );

    return updated;
  }

  async deleteTool(id: string): Promise<{ message: string }> {
    const result = await this.db.query(
      `UPDATE ai_tools SET is_active = false, updated_at = NOW() WHERE id = $1 RETURNING slug`,
      [id],
    );

    if (!result.rows.length) {
      throw new NotFoundException('Tool not found');
    }

    // Remove from Typesense
    this.typesenseService
      .deleteTool(result.rows[0].slug)
      .catch((err) => this.logger.warn('Typesense delete failed', err));

    return { message: 'Tool deactivated' };
  }

  async verifyTool(id: string): Promise<Record<string, unknown>> {
    const result = await this.db.query(
      `UPDATE ai_tools
       SET is_verified = true, updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id],
    );

    if (!result.rows.length) {
      throw new NotFoundException('Tool not found');
    }

    const tool = result.rows[0];
    this.syncToolToTypesense(tool).catch(() => { /* non-critical */ });
    return tool;
  }

  // ── Categories ─────────────────────────────────────────────────────────────

  async createCategory(dto: CreateCategoryDto): Promise<Record<string, unknown>> {
    const slug =
      dto.slug ??
      dto.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const id = uuidv4();

    const result = await this.db.query(
      `INSERT INTO categories (id, name, slug, description, icon_url, parent_id, display_order, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       RETURNING *`,
      [
        id, dto.name, slug, dto.description ?? null, dto.icon_url ?? null,
        dto.parent_id ?? null, dto.display_order ?? 0,
      ],
    );

    return result.rows[0];
  }

  async updateCategory(
    id: string,
    dto: UpdateCategoryDto,
  ): Promise<Record<string, unknown>> {
    const setFields: string[] = [];
    const params: unknown[] = [];

    const fieldMap: Array<[keyof UpdateCategoryDto, string]> = [
      ['name', 'name'],
      ['slug', 'slug'],
      ['description', 'description'],
      ['icon_url', 'icon_url'],
      ['parent_id', 'parent_id'],
      ['display_order', 'display_order'],
    ];

    for (const [dtoKey, dbCol] of fieldMap) {
      if (dto[dtoKey] !== undefined) {
        params.push(dto[dtoKey]);
        setFields.push(`${dbCol} = $${params.length}`);
      }
    }

    if (!setFields.length) {
      const r = await this.db.query('SELECT * FROM categories WHERE id = $1', [id]);
      if (!r.rows.length) throw new NotFoundException('Category not found');
      return r.rows[0];
    }

    params.push(new Date());
    setFields.push(`updated_at = $${params.length}`);
    params.push(id);

    const result = await this.db.query(
      `UPDATE categories SET ${setFields.join(', ')} WHERE id = $${params.length} RETURNING *`,
      params,
    );

    if (!result.rows.length) throw new NotFoundException('Category not found');
    return result.rows[0];
  }

  // ── Workflows ──────────────────────────────────────────────────────────────

  async listWorkflows(): Promise<Record<string, unknown>[]> {
    const result = await this.db.query(
      `SELECT wt.id, wt.name, wt.slug, wt.description, wt.task_pattern,
              wt.category_id, wt.complexity, wt.estimated_time, wt.is_active,
              wt.created_at, wt.updated_at,
              COUNT(ws.id)::INT AS step_count
       FROM workflow_templates wt
       LEFT JOIN workflow_steps ws ON ws.workflow_id = wt.id
       GROUP BY wt.id
       ORDER BY wt.created_at DESC`,
    );

    return result.rows;
  }

  async createWorkflow(dto: CreateWorkflowDto): Promise<Record<string, unknown>> {
    const slug =
      dto.slug ??
      dto.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const workflowId = uuidv4();
    const client = await this.db.connect();

    try {
      await client.query('BEGIN');

      // Insert workflow template
      const wfResult = await client.query(
        `INSERT INTO workflow_templates
           (id, name, slug, description, task_pattern, category_id, complexity, estimated_time, is_active, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,NOW(),NOW())
         RETURNING *`,
        [
          workflowId, dto.name, slug, dto.description ?? null,
          dto.task_pattern, dto.category_id, dto.complexity,
          dto.estimated_time ?? null,
        ],
      );

      const workflow = wfResult.rows[0];
      const stepsWithIds: Record<string, unknown>[] = [];

      // Insert steps and tool recommendations
      for (const step of dto.steps ?? []) {
        const stepId = uuidv4();

        await client.query(
          `INSERT INTO workflow_steps
             (id, workflow_id, step_number, title, description, category_id, is_optional, created_at, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,NOW(),NOW())`,
          [
            stepId, workflowId, step.step_number, step.title,
            step.description ?? null, step.category_id ?? null,
            step.is_optional ?? false,
          ],
        );

        for (const rec of step.tool_recommendations ?? []) {
          await client.query(
            `INSERT INTO step_tool_recommendations (id, step_id, tool_id, relevance_score, reason, created_at)
             VALUES ($1,$2,$3,$4,$5,NOW())`,
            [
              uuidv4(), stepId, rec.tool_id,
              rec.relevance_score ?? 1.0, rec.reason ?? null,
            ],
          );
        }

        stepsWithIds.push({ ...step, id: stepId });
      }

      await client.query('COMMIT');
      return { ...workflow, steps: stepsWithIds };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async updateWorkflow(
    id: string,
    dto: UpdateWorkflowDto,
  ): Promise<Record<string, unknown>> {
    const setFields: string[] = [];
    const params: unknown[] = [];

    const fieldMap: Array<[keyof UpdateWorkflowDto, string]> = [
      ['name', 'name'],
      ['slug', 'slug'],
      ['description', 'description'],
      ['task_pattern', 'task_pattern'],
      ['category_id', 'category_id'],
      ['complexity', 'complexity'],
      ['estimated_time', 'estimated_time'],
      ['is_active', 'is_active'],
    ];

    for (const [dtoKey, dbCol] of fieldMap) {
      if ((dto as any)[dtoKey] !== undefined) {
        params.push((dto as any)[dtoKey]);
        setFields.push(`${dbCol} = $${params.length}`);
      }
    }

    if (setFields.length) {
      params.push(new Date());
      setFields.push(`updated_at = $${params.length}`);
      params.push(id);

      const result = await this.db.query(
        `UPDATE workflow_templates SET ${setFields.join(', ')} WHERE id = $${params.length} RETURNING *`,
        params,
      );

      if (!result.rows.length) throw new NotFoundException('Workflow not found');
    }

    // Update steps if provided
    if (dto.steps?.length) {
      const client = await this.db.connect();
      try {
        await client.query('BEGIN');

        // Delete existing steps + recommendations, then re-insert
        await client.query(
          `DELETE FROM step_tool_recommendations WHERE step_id IN
           (SELECT id FROM workflow_steps WHERE workflow_id = $1)`,
          [id],
        );
        await client.query('DELETE FROM workflow_steps WHERE workflow_id = $1', [id]);

        for (const step of dto.steps) {
          const stepId = uuidv4();
          await client.query(
            `INSERT INTO workflow_steps
               (id, workflow_id, step_number, title, description, category_id, is_optional, created_at, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,NOW(),NOW())`,
            [
              stepId, id, step.step_number, step.title,
              step.description ?? null, step.category_id ?? null,
              step.is_optional ?? false,
            ],
          );

          for (const rec of step.tool_recommendations ?? []) {
            await client.query(
              `INSERT INTO step_tool_recommendations (id, step_id, tool_id, relevance_score, reason, created_at)
               VALUES ($1,$2,$3,$4,$5,NOW())`,
              [uuidv4(), stepId, rec.tool_id, rec.relevance_score ?? 1.0, rec.reason ?? null],
            );
          }
        }

        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    const wf = await this.db.query('SELECT * FROM workflow_templates WHERE id = $1', [id]);
    return wf.rows[0];
  }

  // ── Keywords ───────────────────────────────────────────────────────────────

  async listKeywords(): Promise<Record<string, unknown>[]> {
    const result = await this.db.query(
      `SELECT id, keyword, synonyms, category_id, weight, created_at
       FROM task_keywords
       ORDER BY keyword ASC`,
    );
    return result.rows;
  }

  async createKeyword(dto: CreateKeywordDto): Promise<Record<string, unknown>> {
    const id = uuidv4();

    const result = await this.db.query(
      `INSERT INTO task_keywords (id, keyword, synonyms, category_id, weight, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING *`,
      [
        id, dto.keyword, dto.synonyms ?? null,
        dto.category_id ?? null, dto.weight ?? 1.0,
      ],
    );

    return result.rows[0];
  }

  // ── Analytics ──────────────────────────────────────────────────────────────

  async getAnalyticsOverview(): Promise<Record<string, unknown>> {
    // MAU: distinct user_id from user_activity_log in last 30 days
    const mauResult = await this.db.query<{ mau: string }>(
      `SELECT COUNT(DISTINCT user_id)::INT AS mau
       FROM user_activity_log
       WHERE created_at >= NOW() - INTERVAL '30 days'
         AND user_id IS NOT NULL`,
    );

    // Total searches in last 7 days
    const searchResult = await this.db.query<{ total: string }>(
      `SELECT COUNT(*)::INT AS total
       FROM search_queries
       WHERE created_at >= NOW() - INTERVAL '7 days'`,
    );

    // Total outbound clicks in last 7 days
    const clickResult = await this.db.query<{ total: string }>(
      `SELECT COUNT(*)::INT AS total
       FROM user_activity_log
       WHERE event_type = 'click_outbound'
         AND created_at >= NOW() - INTERVAL '7 days'`,
    );

    // Top tools by outbound clicks (last 7 days)
    const topToolsResult = await this.db.query(
      `SELECT t.id, t.name, t.slug, t.logo_url,
              COUNT(al.id)::INT AS click_count
       FROM user_activity_log al
       JOIN ai_tools t ON t.id = al.tool_id
       WHERE al.event_type = 'click_outbound'
         AND al.created_at >= NOW() - INTERVAL '7 days'
       GROUP BY t.id, t.name, t.slug, t.logo_url
       ORDER BY click_count DESC
       LIMIT 10`,
    );

    // New tools in last 7 days
    const newToolsResult = await this.db.query<{ count: string }>(
      `SELECT COUNT(*)::INT AS count
       FROM ai_tools
       WHERE created_at >= NOW() - INTERVAL '7 days'`,
    );

    return {
      mau: parseInt(mauResult.rows[0]?.mau ?? '0', 10),
      total_searches_7d: parseInt(searchResult.rows[0]?.total ?? '0', 10),
      total_clicks_7d: parseInt(clickResult.rows[0]?.total ?? '0', 10),
      top_tools: topToolsResult.rows,
      new_tools_7d: parseInt(newToolsResult.rows[0]?.count ?? '0', 10),
    };
  }

  async getUnmatched(): Promise<Record<string, unknown>[]> {
    const result = await this.db.query(
      `SELECT query_text, COUNT(*)::INT AS count
       FROM search_queries
       WHERE matched_workflow_id IS NULL
         AND LENGTH(query_text) >= 3
       GROUP BY query_text
       ORDER BY count DESC
       LIMIT 50`,
    );

    return result.rows;
  }

  // ── Moderation ─────────────────────────────────────────────────────────────

  async getPendingReviews(): Promise<Record<string, unknown>[]> {
    const result = await this.db.query(
      `SELECT r.id, r.rating, r.title, r.body, r.is_verified_user,
              r.helpful_count, r.is_active, r.created_at,
              t.name AS tool_name, t.slug AS tool_slug,
              u.email AS user_email, u.display_name AS user_display_name
       FROM reviews r
       JOIN ai_tools t ON t.id = r.tool_id
       LEFT JOIN users u ON u.id = r.user_id
       WHERE r.is_active = true
       ORDER BY r.created_at DESC`,
    );

    return result.rows;
  }

  async getOpenReports(): Promise<Record<string, unknown>[]> {
    const result = await this.db.query(
      `SELECT tr.id, tr.reason, tr.description, tr.status, tr.created_at,
              t.name AS tool_name, t.slug AS tool_slug,
              u.email AS reporter_email
       FROM tool_reports tr
       JOIN ai_tools t ON t.id = tr.tool_id
       LEFT JOIN users u ON u.id = tr.reporter_id
       WHERE tr.status = 'open'
       ORDER BY tr.created_at DESC`,
    );

    return result.rows;
  }

  // ── Private helpers ────────────────────────────────────────────────────────

  private async getToolById(id: string): Promise<Record<string, unknown>> {
    const result = await this.db.query('SELECT * FROM ai_tools WHERE id = $1', [id]);
    if (!result.rows.length) throw new NotFoundException('Tool not found');
    return result.rows[0];
  }

  private async syncToolToTypesense(tool: any): Promise<void> {
    // Fetch category name for the tool
    let categoryName = '';
    if (tool.category_id) {
      const catResult = await this.db.query<{ name: string }>(
        'SELECT name FROM categories WHERE id = $1',
        [tool.category_id],
      );
      categoryName = catResult.rows[0]?.name ?? '';
    }

    await this.typesenseService.indexTool({
      id: tool.id,
      name: tool.name ?? '',
      slug: tool.slug ?? '',
      tagline: tool.tagline ?? '',
      description: tool.description ?? '',
      category_name: categoryName,
      pricing_model: tool.pricing_model ?? '',
      platforms: tool.platforms ?? [],
      tags: tool.tags ?? [],
      features: tool.features ?? [],
      integrations: tool.integrations ?? [],
      company_name: tool.company_name ?? '',
      avg_rating: parseFloat(tool.avg_rating ?? '0'),
      popularity_score: parseFloat(tool.popularity_score ?? '0'),
      ranking_score: parseFloat(tool.ranking_score ?? '0'),
      is_verified: tool.is_verified ?? false,
      api_available: tool.api_available ?? false,
      created_at: tool.created_at
        ? Math.floor(new Date(tool.created_at).getTime() / 1000)
        : 0,
    });
  }
}
