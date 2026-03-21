import { Controller, Post, Body, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { DB_POOL } from '../../database/database.module';
import { Public } from '../../common/decorators/public.decorator';
import { AiService } from '../ai/ai.service';
import { CacheService } from '../../cache/cache.service';

// Words that should not be used for workflow matching
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'be', 'been', 'for', 'to', 'of',
  'in', 'on', 'at', 'no', 'by', 'as', 'or', 'and', 'ai', 'with', 'tool',
  'tools', 'app', 'apps', 'use', 'using', 'best', 'good', 'top', 'how',
  'what', 'get', 'do', 'my', 'me', 'you', 'it', 'its', 'this', 'that',
  'can', 'could', 'would', 'should', 'will', 'help', 'need', 'want', 'find',
  'show', 'free', 'new', 'vs', 'like', 'also', 'some', 'any',
]);

function getSignificantWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[\s\-_]+/)
    .map((w) => w.replace(/[^a-z]/g, ''))
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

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
  constructor(
    @Inject(DB_POOL) private readonly db: Pool,
    private readonly ai: AiService,
    private readonly cache: CacheService,
  ) {}

  @Post()
  async recommend(@Body() dto: RecommendDto) {
    const start = Date.now();
    const query = (dto.query || '').trim();

    // Check cache first
    const cacheKey = `recommend:${query.toLowerCase()}`;
    const cached = await this.cache.get<unknown>(cacheKey);
    if (cached) return cached;

    // 1. Try to match a workflow template via task_pattern regex
    const workflowResult = await this.db.query<{
      id: string;
      name: string;
      slug: string;
      description: string;
      task_pattern: string;
      complexity: string;
      estimated_time: string;
      category_id: string;
    }>(
      `SELECT id, name, slug, description, task_pattern, complexity, estimated_time, category_id
       FROM workflow_templates
       WHERE is_active = true
       ORDER BY use_count DESC, created_at ASC
       LIMIT 100`,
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

    // 2. Keyword scoring — match significant query words against workflow name
    if (!matchedWorkflow) {
      const queryWords = getSignificantWords(query);
      if (queryWords.length > 0) {
        let bestScore = 0;
        let bestMatch: typeof workflowResult.rows[0] | null = null;

        for (const wf of workflowResult.rows) {
          const wfWords = getSignificantWords(wf.name);
          let score = 0;
          for (const qw of queryWords) {
            if (wfWords.some((ww) => ww === qw)) {
              score += 3; // exact match
            } else if (qw.length >= 5 && wfWords.some((ww) => ww.startsWith(qw) || qw.startsWith(ww))) {
              score += 1; // prefix match only for longer words
            }
          }
          if (score > bestScore) {
            bestScore = score;
            bestMatch = wf;
          }
        }

        // Require at least one strong match (exact word hit)
        if (bestScore >= 3 && bestMatch) {
          matchedWorkflow = bestMatch;
          confidenceScore = 0.50 + Math.min(bestScore * 0.08, 0.30);
        }
      }
    }

    // 3. Task keywords matching — exact keyword/synonym match to find relevant category
    if (!matchedWorkflow) {
      const queryWords = getSignificantWords(query);
      if (queryWords.length > 0) {
        const kwResult = await this.db.query<{
          keyword: string;
          synonyms: string[];
          category_id: string;
          weight: number;
          category_slug: string;
        }>(
          `SELECT tk.keyword, tk.synonyms, tk.category_id, tk.weight, c.slug AS category_slug
           FROM task_keywords tk
           LEFT JOIN categories c ON tk.category_id = c.id
           WHERE tk.keyword = ANY($1::text[])
              OR tk.synonyms && $1::text[]
           ORDER BY tk.weight DESC
           LIMIT 5`,
          [queryWords],
        );

        if (kwResult.rows.length > 0) {
          const topCategoryId = kwResult.rows[0].category_id;
          // Only use a workflow from the matched category — never fall back to all workflows
          const categoryWorkflows = workflowResult.rows.filter(
            (wf) => wf.category_id === topCategoryId,
          );

          if (categoryWorkflows.length > 0) {
            matchedWorkflow = categoryWorkflows[0];
            confidenceScore = 0.55 + Math.min(kwResult.rows.length * 0.05, 0.2);
          }
        }
      }
    }

    // 5. No match — build a generic workflow from search results
    if (!matchedWorkflow) {
      // Build per-word ILIKE patterns for broader matching (e.g. "image upscaler" → ["%image%", "%upscaler%"])
      const sigWords = getSignificantWords(query);
      const wordPatterns = sigWords.length > 0 ? sigWords.map((w) => `%${w}%`) : [`%${query}%`];

      const topTools = await this.db.query<{
        id: string; slug: string; name: string; tagline: string; logo_url: string;
        pricing_model: string; avg_rating: string; ranking_score: string;
      }>(
        `SELECT t.id, t.slug, t.name, t.tagline, t.logo_url, t.pricing_model, t.avg_rating, t.ranking_score
         FROM ai_tools t
         WHERE t.is_active = true
           AND (
             to_tsvector('english', t.name || ' ' || COALESCE(t.tagline,'') || ' ' || COALESCE(t.description,'')) @@ plainto_tsquery('english', $1)
             OR t.name ILIKE ANY($2::text[])
             OR t.tagline ILIKE ANY($2::text[])
             OR t.description ILIKE ANY($2::text[])
           )
         ORDER BY t.ranking_score DESC LIMIT 9`,
        [query, wordPatterns],
      );

      // Only fall back to top-ranked tools if we truly have nothing relevant
      let toolsSource = topTools.rows;
      if (toolsSource.length < 3) {
        const fallback = await this.db.query<typeof topTools.rows[0]>(
          `SELECT t.id, t.slug, t.name, t.tagline, t.logo_url, t.pricing_model, t.avg_rating, t.ranking_score
           FROM ai_tools t WHERE t.is_active = true
           ORDER BY t.ranking_score DESC LIMIT 9`,
        );
        // Append fallback but keep query-relevant tools at top
        toolsSource = [...topTools.rows, ...fallback.rows.filter(f => !topTools.rows.find(t => t.id === f.id))].slice(0, 9);
      }

      const toolList = toolsSource.map((t, i) => ({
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
      ];

      const dynamicResult = {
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
      await this.cache.set(cacheKey, dynamicResult, 120);
      return dynamicResult;
    }

    // 6. Load steps for matched workflow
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

    // 7. Increment use_count (fire-and-forget)
    this.db.query('UPDATE workflow_templates SET use_count = use_count + 1 WHERE id = $1', [matchedWorkflow.id]).catch(() => null);

    // 8. Generate Claude reasoning for top tool per step
    const aiInputs = steps
      .filter((s) => s.recommended_tools.length > 0)
      .map((s) => ({
        step_id: s.id,
        step_title: s.title,
        tool_id: s.recommended_tools[0].id,
        tool_name: s.recommended_tools[0].name,
        tool_tagline: s.recommended_tools[0].tagline,
        tool_features: [],
      }));

    const aiReasons = await this.ai.generateWorkflowReasons(
      query,
      matchedWorkflow.name,
      aiInputs,
    ).catch(() => null);

    // Merge Claude reasons into top tool of each step
    if (aiReasons) {
      for (const step of steps) {
        const aiReason = aiReasons.find(
          (r) => r.step_id === step.id && step.recommended_tools[0]?.id === r.tool_id,
        );
        if (aiReason?.reason && step.recommended_tools[0]) {
          step.recommended_tools[0].reason = aiReason.reason;
        }
      }
    }

    const workflow: Workflow = {
      id: matchedWorkflow.id,
      name: matchedWorkflow.name,
      description: matchedWorkflow.description,
      complexity: matchedWorkflow.complexity,
      estimated_time: matchedWorkflow.estimated_time,
      confidence_score: confidenceScore,
      steps,
    };

    const response = {
      workflow,
      metadata: {
        matched_keywords: query.split(/\s+/).filter((w) => w.length > 2),
        matched_categories: [],
        processing_time_ms: Date.now() - start,
      },
    };

    // Cache for 5 minutes
    await this.cache.set(cacheKey, response, 300);
    return response;
  }
}
