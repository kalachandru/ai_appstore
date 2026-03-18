'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  Clock,
  BarChart2,
  Layers,
  GitCompare,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import clsx from 'clsx';
import type { RecommendResponse } from '@/lib/types';
import Badge from '@/components/ui/Badge';
import WorkflowStepComponent from './WorkflowStep';

interface WorkflowViewProps {
  response: RecommendResponse;
  onCompare?: (toolIds: string[]) => void;
}

const complexityConfig = {
  simple: { label: 'Simple', variant: 'success' as const, color: 'text-green-600' },
  moderate: { label: 'Moderate', variant: 'warning' as const, color: 'text-yellow-600' },
  complex: { label: 'Complex', variant: 'danger' as const, color: 'text-red-600' },
};

export default function WorkflowView({ response, onCompare }: WorkflowViewProps) {
  const router = useRouter();
  const { workflow, metadata } = response;

  const complexity = complexityConfig[workflow.complexity] || complexityConfig.moderate;
  const confidence = Math.round(workflow.confidence_score * 100);

  const allToolSlugs = workflow.steps
    .flatMap((s) => s.recommended_tools.map((t) => t.slug))
    .filter((slug, idx, arr) => arr.indexOf(slug) === idx);

  const handleCompare = (toolSlugs: string[]) => {
    if (onCompare) {
      onCompare(toolSlugs);
    } else {
      router.push(`/compare?tools=${toolSlugs.slice(0, 4).join(',')}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Workflow header card */}
      <div className="bg-gradient-to-br from-primary-700 to-secondary-600 rounded-2xl p-6 text-white">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-5 h-5 text-yellow-300" />
              <span className="text-sm font-medium text-blue-100 uppercase tracking-wider">
                Workflow Recommendation
              </span>
            </div>
            <h2 className="text-2xl font-bold mb-2">{workflow.name}</h2>
            <p className="text-blue-100 text-sm leading-relaxed max-w-2xl">
              {workflow.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-4">
              <div className="flex items-center gap-1.5 bg-white/20 rounded-lg px-3 py-1.5">
                <Layers className="w-4 h-4" />
                <span className="text-sm font-medium">{workflow.steps.length} Steps</span>
              </div>
              <div className="flex items-center gap-1.5 bg-white/20 rounded-lg px-3 py-1.5">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">{workflow.estimated_time}</span>
              </div>
              <div className={clsx(
                'flex items-center gap-1.5 rounded-lg px-3 py-1.5',
                workflow.complexity === 'simple' ? 'bg-green-400/30' :
                workflow.complexity === 'moderate' ? 'bg-yellow-400/30' :
                'bg-red-400/30'
              )}>
                <BarChart2 className="w-4 h-4" />
                <span className="text-sm font-medium">{complexity.label} Complexity</span>
              </div>
            </div>
          </div>

          {/* Confidence score */}
          <div className="bg-white/10 rounded-xl p-4 text-center min-w-[120px]">
            <p className="text-xs text-blue-200 mb-1">Confidence</p>
            <div className="text-3xl font-bold mb-1">{confidence}%</div>
            <div className="w-full bg-white/20 rounded-full h-1.5">
              <div
                className="bg-white rounded-full h-1.5 transition-all"
                style={{ width: `${confidence}%` }}
              />
            </div>
          </div>
        </div>

        {/* Metadata */}
        {(metadata.matched_keywords.length > 0 || metadata.matched_categories.length > 0) && (
          <div className="mt-4 pt-4 border-t border-white/20">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-blue-200">Matched:</span>
              {metadata.matched_keywords.map((kw) => (
                <span
                  key={kw}
                  className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full"
                >
                  {kw}
                </span>
              ))}
              {metadata.matched_categories.map((cat) => (
                <span
                  key={cat}
                  className="text-xs bg-yellow-400/30 text-yellow-100 px-2 py-0.5 rounded-full"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Steps overview (desktop horizontal) */}
      <div className="hidden lg:flex items-center gap-2 overflow-x-auto pb-2">
        {workflow.steps.map((step, idx) => (
          <React.Fragment key={step.id}>
            <a
              href={`#step-${step.id}`}
              className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2.5 hover:border-primary-700/40 hover:shadow-sm transition-all flex-shrink-0 group"
            >
              <div className="w-6 h-6 rounded-full bg-primary-700 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                {idx + 1}
              </div>
              <span className="text-sm font-medium text-gray-700 group-hover:text-primary-700 transition-colors whitespace-nowrap">
                {step.title}
              </span>
              {step.is_optional && (
                <span className="text-xs text-gray-400">(opt)</span>
              )}
            </a>
            {idx < workflow.steps.length - 1 && (
              <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {workflow.steps.map((step, idx) => (
          <div id={`step-${step.id}`} key={step.id}>
            <WorkflowStepComponent
              step={step}
              stepNumber={idx + 1}
              isFirst={idx === 0}
              isLast={idx === workflow.steps.length - 1}
              onCompare={handleCompare}
            />
          </div>
        ))}
      </div>

      {/* Overall compare CTA */}
      {allToolSlugs.length >= 2 && (
        <div className="bg-gray-50 rounded-xl border border-gray-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              <span className="font-semibold text-gray-900">Compare All Recommended Tools</span>
            </div>
            <p className="text-sm text-gray-500">
              View {allToolSlugs.length} tools side-by-side to make your final decision.
            </p>
          </div>
          <button
            onClick={() => handleCompare(allToolSlugs)}
            className="flex items-center gap-2 bg-primary-700 hover:bg-primary-800 text-white font-medium px-5 py-2.5 rounded-lg transition-colors flex-shrink-0"
          >
            <GitCompare className="w-4 h-4" />
            Compare All Tools
          </button>
        </div>
      )}

      {/* Processing info */}
      <p className="text-xs text-gray-400 text-right">
        Processed in {metadata.processing_time_ms}ms
      </p>
    </div>
  );
}
