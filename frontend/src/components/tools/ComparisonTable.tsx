'use client';

import React from 'react';
import Link from 'next/link';
import {
  Check,
  X as XIcon,
  ExternalLink,
  Star,
  Trash2,
  Plus,
  CheckCircle,
} from 'lucide-react';
import clsx from 'clsx';
import type { Tool } from '@/lib/types';
import Badge from '@/components/ui/Badge';

interface ComparisonTableProps {
  tools: Tool[];
  onRemoveTool?: (toolId: string) => void;
  onAddTool?: () => void;
}

const pricingConfig: Record<string, { label: string; variant: 'success' | 'info' | 'default' | 'purple' }> = {
  free: { label: 'Free', variant: 'success' },
  freemium: { label: 'Freemium', variant: 'info' },
  paid: { label: 'Paid', variant: 'default' },
  enterprise: { label: 'Enterprise', variant: 'purple' },
  contact: { label: 'Contact', variant: 'default' },
};

type RowKey =
  | 'pricing'
  | 'rating'
  | 'reviews'
  | 'api'
  | 'platforms'
  | 'integrations'
  | 'founded'
  | 'verified'
  | 'features';

interface ComparisonRow {
  key: RowKey;
  label: string;
  getValue: (tool: Tool) => React.ReactNode;
  getBestIndex?: (tools: Tool[]) => number | null;
}

const rows: ComparisonRow[] = [
  {
    key: 'pricing',
    label: 'Pricing',
    getValue: (tool) => {
      const config = pricingConfig[tool.pricing_model] || { label: tool.pricing_model, variant: 'default' as const };
      return <Badge variant={config.variant}>{config.label}</Badge>;
    },
    getBestIndex: (tools) => {
      const order = ['free', 'freemium', 'paid', 'enterprise', 'contact'];
      let bestIdx = 0;
      let bestOrder = order.indexOf(tools[0]?.pricing_model);
      tools.forEach((t, i) => {
        const o = order.indexOf(t.pricing_model);
        if (o < bestOrder) {
          bestOrder = o;
          bestIdx = i;
        }
      });
      return bestIdx;
    },
  },
  {
    key: 'rating',
    label: 'Rating',
    getValue: (tool) => (
      <div className="flex items-center gap-1.5">
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={clsx(
                'w-3.5 h-3.5',
                star <= Math.round(tool.avg_rating)
                  ? 'text-amber-400 fill-amber-400'
                  : 'text-gray-200 fill-gray-200'
              )}
            />
          ))}
        </div>
        <span className="text-sm font-semibold text-gray-800">
          {tool.avg_rating > 0 ? tool.avg_rating.toFixed(1) : 'N/A'}
        </span>
      </div>
    ),
    getBestIndex: (tools) => {
      let bestIdx = 0;
      let bestRating = tools[0]?.avg_rating || 0;
      tools.forEach((t, i) => {
        if (t.avg_rating > bestRating) {
          bestRating = t.avg_rating;
          bestIdx = i;
        }
      });
      return bestRating > 0 ? bestIdx : null;
    },
  },
  {
    key: 'reviews',
    label: 'Reviews',
    getValue: (tool) => (
      <span className="text-sm text-gray-700">
        {tool.total_reviews > 0 ? tool.total_reviews.toLocaleString() : 'No reviews'}
      </span>
    ),
    getBestIndex: (tools) => {
      let bestIdx = 0;
      let bestCount = tools[0]?.total_reviews || 0;
      tools.forEach((t, i) => {
        if (t.total_reviews > bestCount) {
          bestCount = t.total_reviews;
          bestIdx = i;
        }
      });
      return bestCount > 0 ? bestIdx : null;
    },
  },
  {
    key: 'api',
    label: 'API Available',
    getValue: (tool) =>
      tool.api_available ? (
        <Check className="w-5 h-5 text-green-500" />
      ) : (
        <XIcon className="w-5 h-5 text-gray-300" />
      ),
    getBestIndex: (tools) => {
      const idx = tools.findIndex((t) => t.api_available);
      return idx >= 0 ? idx : null;
    },
  },
  {
    key: 'platforms',
    label: 'Platforms',
    getValue: (tool) => (
      <div className="flex flex-wrap gap-1">
        {(tool.platforms || []).slice(0, 4).map((p) => (
          <span
            key={p}
            className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full"
          >
            {p}
          </span>
        ))}
        {(tool.platforms || []).length > 4 && (
          <span className="text-xs text-gray-400">
            +{tool.platforms.length - 4}
          </span>
        )}
      </div>
    ),
    getBestIndex: (tools) => {
      let bestIdx = 0;
      let bestCount = tools[0]?.platforms?.length || 0;
      tools.forEach((t, i) => {
        const count = t.platforms?.length || 0;
        if (count > bestCount) {
          bestCount = count;
          bestIdx = i;
        }
      });
      return bestCount > 0 ? bestIdx : null;
    },
  },
  {
    key: 'integrations',
    label: 'Integrations',
    getValue: (tool) => (
      <span className="text-sm text-gray-700">
        {(tool.integrations || []).length > 0
          ? `${tool.integrations.length} integrations`
          : 'None listed'}
      </span>
    ),
    getBestIndex: (tools) => {
      let bestIdx = 0;
      let bestCount = tools[0]?.integrations?.length || 0;
      tools.forEach((t, i) => {
        const count = t.integrations?.length || 0;
        if (count > bestCount) {
          bestCount = count;
          bestIdx = i;
        }
      });
      return bestCount > 0 ? bestIdx : null;
    },
  },
  {
    key: 'founded',
    label: 'Founded',
    getValue: (tool) => (
      <span className="text-sm text-gray-700">
        {tool.founded_year || 'N/A'}
      </span>
    ),
  },
  {
    key: 'verified',
    label: 'Verified',
    getValue: (tool) =>
      tool.is_verified ? (
        <div className="flex items-center gap-1 text-blue-600">
          <CheckCircle className="w-4 h-4" />
          <span className="text-xs font-medium">Verified</span>
        </div>
      ) : (
        <span className="text-xs text-gray-400">Unverified</span>
      ),
  },
  {
    key: 'features',
    label: 'Key Features',
    getValue: (tool) => (
      <ul className="space-y-1">
        {(tool.features || []).slice(0, 4).map((f, i) => (
          <li key={i} className="flex items-start gap-1.5 text-xs text-gray-600">
            <Check className="w-3.5 h-3.5 text-green-500 flex-shrink-0 mt-0.5" />
            <span>{f}</span>
          </li>
        ))}
        {(tool.features || []).length === 0 && (
          <li className="text-xs text-gray-400">No features listed</li>
        )}
      </ul>
    ),
  },
];

export default function ComparisonTable({ tools, onRemoveTool, onAddTool }: ComparisonTableProps) {
  if (tools.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Plus className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No tools to compare</h3>
        <p className="text-sm text-gray-500 mb-4">Add tools to start comparing them side by side.</p>
        {onAddTool && (
          <button
            onClick={onAddTool}
            className="btn-primary"
          >
            Add Tools to Compare
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="comparison-table w-full border-collapse min-w-[600px]">
        <thead>
          <tr>
            {/* Dimension column */}
            <th className="text-left p-4 bg-gray-50 border border-gray-200 font-semibold text-sm text-gray-600 w-36 sticky left-0 z-10">
              Feature
            </th>
            {/* Tool columns */}
            {tools.map((tool) => {
              const initials = tool.name.charAt(0).toUpperCase();
              return (
                <th
                  key={tool.id}
                  className="p-4 bg-gray-50 border border-gray-200 text-center"
                  style={{ minWidth: '200px' }}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-primary-700 to-secondary-600 flex items-center justify-center flex-shrink-0">
                      {tool.logo_url ? (
                        <img
                          src={tool.logo_url}
                          alt={tool.name}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <span className="text-white font-bold">{initials}</span>
                      )}
                    </div>
                    <div>
                      <Link
                        href={`/tools/${tool.slug}`}
                        className="font-semibold text-sm text-gray-900 hover:text-primary-700 transition-colors block"
                      >
                        {tool.name}
                      </Link>
                      {tool.is_verified && (
                        <div className="flex items-center justify-center gap-1 mt-0.5">
                          <CheckCircle className="w-3 h-3 text-blue-500" />
                          <span className="text-xs text-blue-600">Verified</span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <a
                        href={tool.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 text-gray-500 hover:text-primary-700 rounded-lg hover:bg-gray-100 transition-colors"
                        aria-label="Visit website"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      {onRemoveTool && (
                        <button
                          onClick={() => onRemoveTool(tool.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                          aria-label="Remove from comparison"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </th>
              );
            })}
            {/* Add tool column */}
            {tools.length < 4 && onAddTool && (
              <th className="p-4 bg-gray-50 border border-dashed border-gray-300" style={{ minWidth: '160px' }}>
                <button
                  onClick={onAddTool}
                  className="flex flex-col items-center gap-2 w-full py-4 text-gray-400 hover:text-primary-700 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl border-2 border-dashed border-current flex items-center justify-center">
                    <Plus className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium">Add Tool</span>
                </button>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const bestIndex = row.getBestIndex ? row.getBestIndex(tools) : null;
            return (
              <tr key={row.key} className="hover:bg-gray-50/50 transition-colors">
                <td className="p-4 border border-gray-200 bg-white sticky left-0 z-10">
                  <span className="text-sm font-medium text-gray-700">{row.label}</span>
                </td>
                {tools.map((tool, idx) => (
                  <td
                    key={tool.id}
                    className={clsx(
                      'p-4 border border-gray-200 text-center align-middle',
                      bestIndex === idx && 'bg-green-50'
                    )}
                  >
                    <div className="flex justify-center">
                      {row.getValue(tool)}
                    </div>
                    {bestIndex === idx && (
                      <div className="mt-1">
                        <span className="text-xs text-green-600 font-medium">Best</span>
                      </div>
                    )}
                  </td>
                ))}
                {tools.length < 4 && onAddTool && (
                  <td className="p-4 border border-dashed border-gray-200 bg-gray-50/30" />
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
