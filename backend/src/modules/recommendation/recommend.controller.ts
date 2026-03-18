import { Controller, Post, Body, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { DB_POOL } from '../../database/database.module';
import { Public } from '../../common/decorators/public.decorator';

interface RecommendDto {
  query: string;
  filters?: Record<string, unknown>;
}

interface RecommendedTool {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  logo_url: string | null;
  pricing_model: string;
  avg_rating: number;
  ranking_score: number;
  reason: string | null;
  relevance_score: number;
}

interface WorkflowStep {
  id: string;
  step_number: number;
  title: string;
  description: string | null;
  is_optional: boolean;
  recommended_tools: RecommendedTool[];
}

interface Workflow {
  id: string;
  name: string;
  description: string | null;
  complexity: string;
  estimated_time: string | null;
  confidence_score: number;
  steps: WorkflowStep[];
}

@Public()
@Controller('recommend')
export class RecommendController {
  constructor(@Inject(DB_POOL) private readonly db: Pool) {}

  @Post()
  async recommend(@Body() dto: RecommendDto) {
    const start = Date.now();
    const query = (dto.query || '').trim();

    // 1. Try to match a workflow template via task_pattern regex
    const workflowResult = await this.db.query<{
      id: string;
      name: string;
      slug: string;
      description: string;
      task_pattern: string;
      complexity: string;
      estimated_time: string;
    }>(
      `SELECT id, name, slug, description, task_pattern, complexity, estimated_time
       FROM workflow_templates
       WHERE is_active = true
       ORDER BY use_count DESC, created_at ASC`,
    );

    let matchedWorkflow: typeof workflowResult.rows[0] | null = null;
    let confidenceScore = 0;

    // 1. Regex match against task_pattern
    for (const wf of workflowResult.rows) {
      try {
        const regex = new RegExp(wf.task_pattern, 'i');
        if (regex.test(query)) {
          matchedWorkflow = wf;
          confidenceScore = 0.85;
          break;
        }
      } catch {
        // bad regex, skip
      }
    }

    // 2. Keyword scoring — match query words against workflow name + description
    if (!matchedWorkflow) {
      const queryWords = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
      let bestScore = 0;
      let bestMatch: typeof workflowResult.rows[0] | null = null;

      for (const wf of workflowResult.rows) {
        // Only match against workflow name (not description) to avoid false positives
        const wfText = wf.name.toLowerCase();
        // Filter out short stop-words (≤2 chars) so "a", "an", "of" don't create false prefix matches
        const wfWords = wfText.split(/\W+/).filter((w) => w.length > 2);
        const score = queryWords.reduce((acc, qw) => {
          return acc + (wfWords.some((ww) => ww === qw) ? 2 : wfWords.some((ww) => ww.startsWith(qw) || qw.startsWith(ww)) ? 1 : 0);
        }, 0);
        if (score > bestScore) {
          bestScore = score;
          bestMatch = wf;
        }
      }

      if (bestScore >= 2 && bestMatch) {
        matchedWorkflow = bestMatch;
        confidenceScore = 0.4 + Math.min(bestScore * 0.12, 0.35);
      }
    }

    // 3. No match — build a generic workflow from search results
    if (!matchedWorkflow) {
      const topTools = await this.db.query<{
        id: string; slug: string; name: string; tagline: string; logo_url: string;
        pricing_model: string; avg_rating: string; ranking_score: string;
      }>(
        `SELECT t.id, t.slug, t.name, t.tagline, t.logo_url, t.pricing_model, t.avg_rating, t.ranking_score
         FROM ai_tools t
         LEFT JOIN categories c ON t.category_id = c.id
         WHERE t.is_active = true
           AND (to_tsvector('english', t.name || ' ' || COALESCE(t.tagline,'') || ' ' || t.description) @@ plainto_tsquery('english', $1)
             OR t.name ILIKE $2 OR t.description ILIKE $2)
         ORDER BY t.ranking_score DESC LIMIT 9`,
        [query, `%${query}%`],
      );

      const toolList = topTools.rows.map((t, i) => ({
        id: t.id, slug: t.slug, name: t.name, tagline: t.tagline, logo_url: t.logo_url,
        pricing_model: t.pricing_model,
        avg_rating: parseFloat(t.avg_rating),
        ranking_score: parseFloat(t.ranking_score),
        reason: null, relevance_score: 80 - i * 5,
      }));

      // Chunk into 3 steps of 3 tools each
      const dynamicSteps: WorkflowStep[] = [
        { id: 'dyn-1', step_number: 1, title: 'Research & Plan', description: `Explore tools for your ${query} project`, is_optional: false, recommended_tools: toolList.slice(0, 3) },
        { id: 'dyn-2', step_number: 2, title: 'Build & Create', description: `Use AI to accelerate your ${query} workflow`, is_optional: false, recommended_tools: toolList.slice(3, 6) },
        { id: 'dyn-3', step_number: 3, title: 'Refine & Launch', description: 'Polish, review, and publish your work', is_optional: false, recommended_tools: toolList.slice(6, 9) },
      ].filter((s) => s.recommended_tools.length > 0);

      return {
        workflow: {
          id: 'dynamic',
          name: `${query.charAt(0).toUpperCase() + query.slice(1)} Workflow`,
          description: `AI-powered workflow tailored to your query: "${query}"`,
          complexity: 'moderate',
          estimated_time: 'Varies',
          confidence_score: 0.35,
          steps: dynamicSteps,
        },
        metadata: {
          matched_keywords: query.split(/\s+/).filter((w) => w.length > 2),
          matched_categories: [],
          processing_time_ms: Date.now() - start,
        },
      };
    }

    // 3. Load steps for matched workflow
    const stepsResult = await this.db.query<{
      id: string;
      step_number: number;
      title: string;
      description: string;
      is_optional: boolean;
    }>(
      `SELECT id, step_number, title, description, is_optional
       FROM workflow_steps
       WHERE workflow_id = $1
       ORDER BY step_number ASC`,
      [matchedWorkflow.id],
    );

    // 4. Load tool recommendations for each step
    const stepIds = stepsResult.rows.map((s) => s.id);
    let toolRows: Array<{
      step_id: string;
      id: string;
      slug: string;
      name: string;
      tagline: string;
      logo_url: string;
      pricing_model: string;
      avg_rating: string;
      ranking_score: string;
      reason: string;
      relevance_score: string;
    }> = [];

    if (stepIds.length > 0) {
      const toolResult = await this.db.query(
        `SELECT
           str.step_id,
           t.id, t.slug, t.name, t.tagline, t.logo_url,
           t.pricing_model, t.avg_rating, t.ranking_score,
           str.reason, str.relevance_score
         FROM step_tool_recommendations str
         JOIN ai_tools t ON str.tool_id = t.id
         WHERE str.step_id = ANY($1::uuid[]) AND t.is_active = true
         ORDER BY str.step_id, str.relevance_score DESC, str.display_order ASC`,
        [stepIds],
      );
      toolRows = toolResult.rows;
    }

    // 5. Group tools by step
    const toolsByStep = new Map<string, RecommendedTool[]>();
    for (const row of toolRows) {
      if (!toolsByStep.has(row.step_id)) {
        toolsByStep.set(row.step_id, []);
      }
      toolsByStep.get(row.step_id)!.push({
        id: row.id,
        slug: row.slug,
        name: row.name,
        tagline: row.tagline,
        logo_url: row.logo_url,
        pricing_model: row.pricing_model,
        avg_rating: parseFloat(row.avg_rating),
        ranking_score: parseFloat(row.ranking_score),
        reason: row.reason,
        relevance_score: parseFloat(row.relevance_score),
      });
    }

    // 6. Build workflow steps
    const steps: WorkflowStep[] = stepsResult.rows.map((s) => ({
      id: s.id,
      step_number: s.step_number,
      title: s.title,
      description: s.description,
      is_optional: s.is_optional,
      recommended_tools: toolsByStep.get(s.id) || [],
    }));

    // 7. Increment use_count
    this.db.query('UPDATE workflow_templates SET use_count = use_count + 1 WHERE id = $1', [matchedWorkflow.id]).catch(() => null);

    const workflow: Workflow = {
      id: matchedWorkflow.id,
      name: matchedWorkflow.name,
      description: matchedWorkflow.description,
      complexity: matchedWorkflow.complexity,
      estimated_time: matchedWorkflow.estimated_time,
      confidence_score: confidenceScore,
      steps,
    };

    return {
      workflow,
      metadata: {
        matched_keywords: query.split(/\s+/).filter((w) => w.length > 2),
        matched_categories: [],
        processing_time_ms: Date.now() - start,
      },
    };
  }
}
