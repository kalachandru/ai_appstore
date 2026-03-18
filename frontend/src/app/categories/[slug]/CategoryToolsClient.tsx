'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';
import ToolGrid from '@/components/tools/ToolGrid';
import { getCategoryTools } from '@/lib/api';
import type { Tool } from '@/lib/types';

const sortOptions = [
  { value: 'ranking_score', label: 'Best Match' },
  { value: 'avg_rating', label: 'Highest Rated' },
  { value: 'total_reviews', label: 'Most Reviewed' },
  { value: 'name', label: 'A-Z' },
];

const pricingOptions = [
  { value: '', label: 'All Pricing' },
  { value: 'free', label: 'Free' },
  { value: 'freemium', label: 'Freemium' },
  { value: 'paid', label: 'Paid' },
  { value: 'enterprise', label: 'Enterprise' },
];

interface Props {
  slug: string;
  initialTools: Tool[];
  initialTotal: number;
  initialPage: number;
  initialSort: string;
  initialPricing: string;
  limit: number;
}

export default function CategoryToolsClient({
  slug,
  initialTools,
  initialTotal,
  initialPage,
  initialSort,
  initialPricing,
  limit,
}: Props) {
  const [tools, setTools] = useState<Tool[]>(initialTools);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [sort, setSort] = useState(initialSort);
  const [pricing, setPricing] = useState(initialPricing);
  const [loading, setLoading] = useState(false);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const fetchKey = useRef('');

  const fetchTools = useCallback(async (p: number, s: string, pr: string) => {
    const key = `${slug}|${p}|${s}|${pr}`;
    if (fetchKey.current === key) return;
    fetchKey.current = key;

    setLoading(true);
    try {
      const res = await getCategoryTools(slug, {
        page: p,
        limit,
        sort: s,
        pricing: pr || undefined,
      });
      setTools(res.tools || []);
      setTotal(res.total || 0);
    } catch {
      setTools([]);
    } finally {
      setLoading(false);
    }
  }, [slug, limit]);

  // Refetch on filter change (but not on initial mount since we have SSR data)
  const isFirstMount = useRef(true);
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    fetchTools(page, sort, pricing);
  }, [page, sort, pricing, fetchTools]);

  const handleSortChange = (newSort: string) => {
    setSort(newSort);
    setPage(1);
  };

  const handlePricingChange = (newPricing: string) => {
    setPricing(newPricing);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Filter/sort bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <p className="text-sm text-gray-600">
          {loading ? 'Loading...' : `${total} tools found`}
        </p>
        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={pricing}
            onChange={(e) => handlePricingChange(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-primary-700"
          >
            {pricingOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => handleSortChange(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-primary-700"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid */}
      <ToolGrid
        tools={tools}
        loading={loading}
        emptyTitle={`No ${pricing ? pricing + ' ' : ''}tools found`}
        emptyDescription="Try adjusting your filters or check back later."
      />

      {/* Pagination */}
      {totalPages > 1 && !loading && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            let pageNum = i + 1;
            if (totalPages > 5) {
              if (page <= 3) pageNum = i + 1;
              else if (page >= totalPages - 2) pageNum = totalPages - 4 + i;
              else pageNum = page - 2 + i;
            }
            return (
              <button
                key={pageNum}
                onClick={() => setPage(pageNum)}
                className={clsx(
                  'w-9 h-9 rounded-lg text-sm font-medium transition-colors',
                  page === pageNum
                    ? 'bg-primary-700 text-white'
                    : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                )}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
