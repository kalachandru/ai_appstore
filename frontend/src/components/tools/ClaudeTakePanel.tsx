'use client';

import { useState, useRef } from 'react';
import { Sparkles, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import type { Tool } from '@/lib/types';
import { streamClaudeTake } from '@/lib/api';

interface Props {
  tools: Tool[];
}

export default function ClaudeTakePanel({ tools }: Props) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  if (tools.length < 2) return null;

  async function handleGetTake() {
    setLoading(true);
    setText('');
    setDone(false);
    setError('');
    setCollapsed(false);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30_000);

    try {
      const toolIds = tools.map((t) => t.id);
      const stream = await streamClaudeTake(toolIds, controller.signal);
      const reader = stream.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done: streamDone, value } = await reader.read();
        if (streamDone) break;

        const chunk = decoder.decode(value, { stream: true });
        // Parse SSE lines: "data: <json>\n\n"
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim();
            if (data === '[DONE]') {
              setDone(true);
              continue;
            }
            try {
              const parsed = JSON.parse(data) as string;
              setText((prev) => prev + parsed);
            } catch {
              // non-JSON line, skip
            }
          }
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setError('Analysis timed out. Please try again.');
      } else {
        setError(err instanceof Error ? err.message : 'Failed to get analysis');
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
      setDone(true);
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm">Claude&apos;s Take</h3>
            <p className="text-xs text-gray-500">AI-powered comparison analysis</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Tool avatar strip */}
          <div className="flex -space-x-2 mr-2">
            {tools.slice(0, 4).map((tool) => (
              <div
                key={tool.id}
                className="h-7 w-7 rounded-full border-2 border-white bg-gray-100 overflow-hidden flex items-center justify-center text-xs font-bold text-gray-500"
                title={tool.name}
              >
                {tool.logo_url ? (
                  <img src={tool.logo_url} alt={tool.name} className="h-full w-full object-cover" />
                ) : (
                  tool.name.charAt(0)
                )}
              </div>
            ))}
          </div>

          {done && text && (
            <button
              onClick={() => setCollapsed((c) => !c)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-white/60 transition-colors"
              aria-label={collapsed ? 'Expand' : 'Collapse'}
            >
              {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </button>
          )}

          {!loading && (
            <button
              onClick={handleGetTake}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-violet-700 active:scale-95 transition-all disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {text ? 'Refresh' : 'Get Analysis'}
            </button>
          )}

          {loading && (
            <div className="flex items-center gap-2 px-4 py-2 text-sm text-violet-600">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Analyzing...</span>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      {!collapsed && (text || error) && (
        <div ref={containerRef} className="px-6 pb-6">
          <div className="rounded-xl bg-white/70 backdrop-blur-sm border border-violet-100 p-5">
            {error ? (
              <p className="text-sm text-red-600">{error}</p>
            ) : (
              <div className="prose prose-sm prose-gray max-w-none">
                {text.split('\n\n').map((para, i) => (
                  <p key={i} className="text-sm text-gray-700 leading-relaxed mb-3 last:mb-0">
                    {para}
                    {/* Blinking cursor while streaming */}
                    {!done && i === text.split('\n\n').length - 1 && (
                      <span className="inline-block w-0.5 h-4 bg-violet-500 ml-0.5 animate-pulse align-middle" />
                    )}
                  </p>
                ))}
              </div>
            )}
          </div>
          {done && text && (
            <p className="mt-2 text-right text-xs text-gray-400">
              Powered by Claude · Analysis reflects tool data at time of comparison
            </p>
          )}
        </div>
      )}

      {/* Empty state — before clicking */}
      {!text && !loading && !error && (
        <div className="px-6 pb-6">
          <div className="rounded-xl border border-dashed border-violet-200 bg-white/40 px-6 py-8 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-violet-300 mb-3" />
            <p className="text-sm text-gray-500">
              Click &ldquo;Get Analysis&rdquo; to have Claude compare these tools and give you a direct recommendation.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
