import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';

export interface WorkflowReasonInput {
  step_id: string;
  step_title: string;
  tool_id: string;
  tool_name: string;
  tool_tagline: string | null;
  tool_features: string[];
}

export interface WorkflowReason {
  step_id: string;
  tool_id: string;
  reason: string;
}

export interface ToolSummary {
  name: string;
  pricing_model: string;
  avg_rating: number;
  features: string[];
  integrations: string[];
  api_available: boolean;
  tagline: string | null;
}

@Injectable()
export class AiService {
  private client: Anthropic | null = null;

  constructor(private readonly config: ConfigService) {
    const apiKey = this.config.get<string>('ANTHROPIC_API_KEY') || process.env.ANTHROPIC_API_KEY;
    if (apiKey) {
      this.client = new Anthropic({ apiKey });
      console.log('[AiService] Anthropic client initialized');
    } else {
      console.warn('[AiService] ANTHROPIC_API_KEY not set — AI features disabled');
    }
  }

  get isAvailable(): boolean {
    return this.client !== null;
  }

  /**
   * Generate Claude-written reasons for why each tool is ideal for its workflow step.
   * Returns null if AI is unavailable or times out — callers must fall back to DB reasons.
   */
  async generateWorkflowReasons(
    query: string,
    workflowName: string,
    steps: WorkflowReasonInput[],
  ): Promise<WorkflowReason[] | null> {
    if (!this.client || steps.length === 0) return null;

    const stepsText = steps
      .map(
        (s) =>
          `Step "${s.step_title}" → Tool: ${s.tool_name}` +
          (s.tool_tagline ? ` (${s.tool_tagline})` : '') +
          (s.tool_features.length > 0 ? ` | Features: ${s.tool_features.slice(0, 3).join(', ')}` : ''),
      )
      .join('\n');

    const prompt = `User query: "${query}"
Matched workflow: "${workflowName}"

For each step below, write ONE crisp sentence (max 20 words) explaining why that specific tool is ideal for that step. Be direct, specific, and mention the tool name.

${stepsText}

Respond ONLY with valid JSON array:
[{"step_id":"<id>","tool_id":"<id>","reason":"<one sentence>"}]`;

    try {
      const message = await Promise.race([
        this.client.messages.create({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 512,
          messages: [{ role: 'user', content: prompt }],
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI timeout')), 8000),
        ),
      ]);

      const text =
        message.content[0].type === 'text' ? message.content[0].text : '';
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) return null;

      const parsed = JSON.parse(jsonMatch[0]) as WorkflowReason[];

      // Merge back the original step_id and tool_id from our input (don't trust Claude's IDs)
      return steps.map((s, i) => ({
        step_id: s.step_id,
        tool_id: s.tool_id,
        reason: parsed[i]?.reason ?? parsed.find((p) => p.tool_id === s.tool_id)?.reason ?? null,
      })).filter((r) => r.reason !== null) as WorkflowReason[];
    } catch {
      return null;
    }
  }

  /**
   * Stream a "Claude's Take" comparison analysis as SSE text chunks.
   * Yields string chunks. Callers write them to the response stream.
   */
  async *streamComparisonTake(tools: ToolSummary[]): AsyncGenerator<string> {
    if (!this.client) {
      yield "Claude's Take requires an active API key. Please set ANTHROPIC_API_KEY.";
      return;
    }
    if (tools.length < 2) {
      yield `Claude's Take requires at least 2 tools (received ${tools.length}).`;
      return;
    }

    const toolDescriptions = tools
      .map(
        (t) =>
          `**${t.name}** (${t.pricing_model}, ${t.avg_rating.toFixed(1)}★)\n` +
          `  ${t.tagline ?? ''}\n` +
          `  Features: ${t.features.slice(0, 5).join(', ')}\n` +
          `  Integrations: ${t.integrations.slice(0, 4).join(', ')}\n` +
          `  API: ${t.api_available ? 'Yes' : 'No'}`,
      )
      .join('\n\n');

    const prompt = `You are an expert AI tool advisor helping a user choose between these tools:

${toolDescriptions}

Write "Claude's Take" in exactly 3 short paragraphs (no headers, no bullet points):
1. What each tool uniquely excels at — be specific, name the tool
2. Who should pick each one — give concrete personas or use cases
3. Final recommendation — which wins for which scenario, be opinionated

Keep it under 280 words. Be direct, useful, and honest.`;

    try {
      const stream = this.client.messages.stream({
        model: 'claude-sonnet-4-6',
        max_tokens: 512,
        messages: [{ role: 'user', content: prompt }],
      });

      for await (const event of stream) {
        if (
          event.type === 'content_block_delta' &&
          event.delta.type === 'text_delta'
        ) {
          yield event.delta.text;
        }
      }
    } catch (err) {
      yield '\n\n[Unable to generate analysis at this time]';
    }
  }
}
