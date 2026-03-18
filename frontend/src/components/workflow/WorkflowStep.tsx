'use client';

import React from 'react';
import Link from 'next/link';
import { ExternalLink, GitCompare, Star } from 'lucide-react';
import clsx from 'clsx';
import type { WorkflowStep as WorkflowStepType } from '@/lib/types';
import Badge from '@/components/ui/Badge';

interface WorkflowStepProps {
  step: WorkflowStepType;
  stepNumber: number;
  isFirst?: boolean;
  isLast?: boolean;
  onCompare?: (toolIds: string[]) => void;
}

const slotColors: Record<string, string> = {
  'Best Overall': 'bg-primary-700 text-white',
  'Best Free': 'bg-green-600 text-white',
  'Best Value': 'bg-blue-600 text-white',
  'Most Popular': 'bg-purple-600 text-white',
  'Enterprise Pick': 'bg-gray-700 text-white',
};

export default function WorkflowStep({
  step,
  stepNumber,
  isFirst = false,
  isLast = false,
  onCompare,
}: WorkflowStepProps) {
  const tools = step.recommended_tools || [];

  return (
    <div className={clsx(
      'relative bg-white rounded-xl border border-gray-200 p-6',
      !isLast && 'mb-4'
    )}>
      {/* Connector line (desktop) */}
      {!isLast && (
        <div className="hidden lg:block absolute -bottom-4 left-8 w-0.5 h-4 bg-gradient-to-b from-primary-700 to-transparent z-10" />
      )}

      {/* Step header */}
      <div className="flex items-start gap-4 mb-5">
        <div className="flex-shrink-0">
          <div className={clsx(
            'w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold',
            'bg-primary-700 text-white'
          )}>
            {stepNumber}
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-gray-900 text-base">{step.title}</h3>
            {step.is_optional && (
              <Badge variant="warning" size="sm">Optional</Badge>
            )}
          </div>
          <p className="text-sm text-gray-600 mt-1">{step.description}</p>
        </div>
      </div>

      {/* Tools grid */}
      {tools.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {tools.map((tool) => {
              const slotStyle = slotColors[tool.slot] || 'bg-gray-600 text-white';
              return (
                <div
                  key={tool.id}
                  className="border border-gray-200 rounded-lg p-3.5 hover:border-primary-700/30 hover:shadow-sm transition-all group"
                >
                  {/* Tool header */}
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-9 h-9 rounded-lg overflow-hidden bg-gradient-to-br from-primary-700 to-secondary-600 flex items-center justify-center flex-shrink-0">
                      {tool.logo_url ? (
                        <img
                          src={tool.logo_url}
                          alt={tool.name}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <span className="text-white font-bold text-sm">
                          {tool.name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/tools/${tool.slug}`}
                        className="font-semibold text-sm text-gray-900 group-hover:text-primary-700 transition-colors block truncate"
                      >
                        {tool.name}
                      </Link>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {tool.avg_rating > 0 && (
                          <div className="flex items-center gap-0.5">
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                            <span className="text-xs text-gray-600">{tool.avg_rating.toFixed(1)}</span>
                          </div>
                        )}
                        <span className={clsx(
                          'text-xs px-1.5 py-0.5 rounded-full font-medium',
                          slotStyle
                        )}>
                          {tool.slot}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Reason */}
                  {tool.reason && (
                    <p className="text-xs text-gray-500 mb-2.5 line-clamp-2">{tool.reason}</p>
                  )}

                  {/* Pricing */}
                  <div className="flex items-center justify-between">
                    <span className={clsx(
                      'text-xs font-medium px-2 py-0.5 rounded-full',
                      tool.pricing_model === 'free' ? 'bg-green-100 text-green-800' :
                      tool.pricing_model === 'freemium' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-600'
                    )}>
                      {tool.pricing_model.charAt(0).toUpperCase() + tool.pricing_model.slice(1)}
                    </span>
                    <Link
                      href={`/tools/${tool.slug}`}
                      className="text-xs font-medium text-primary-700 hover:underline flex items-center gap-1"
                    >
                      View <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Compare button */}
          {tools.length >= 2 && onCompare && (
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => onCompare(tools.map((t) => t.slug))}
                className="flex items-center gap-1.5 text-sm text-primary-700 hover:text-primary-800 font-medium border border-primary-700/30 hover:border-primary-700 px-3 py-1.5 rounded-lg transition-colors"
              >
                <GitCompare className="w-4 h-4" />
                Compare These Tools
              </button>
            </div>
          )}
        </>
      )}

      {tools.length === 0 && (
        <p className="text-sm text-gray-400 italic">No specific tools recommended for this step.</p>
      )}
    </div>
  );
}
