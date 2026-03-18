'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  Zap,
  Search as SearchIcon,
  AlertCircle,
} from 'lucide-react';
import clsx from 'clsx';
import SearchBar from '@/components/search/SearchBar';
import ToolGrid from '@/components/tools/ToolGrid';
import WorkflowView from '@/components/workflow/WorkflowView';
import { WorkflowSkeleton } from '@/components/ui/LoadingSkeleton';
import { searchTools, recommend, getCategories } from '@/lib/api';
import type { Tool, RecommendResponse, Category } from '@/lib/types';

type TabType = 'search' | 'workflow';

const pricingOptions = [
  { value: '', label: 'Any Pricing' },
  { value: 'free', label: 'Free' },
  { value: 'freemium', label: 'Freemium' },
  { value: 'paid', label: 'Paid' },
  { value: 'enterprise', label: 'Enterprise' },
];

const sortOptions = [
  { value: 'ranking_score', label: 'Best Match' },
  { value: 'avg_rating', label: 'Highest Rated' },
  { value: 'total_reviews', label: 'Most Reviewed' },
  { value: 'name', label: 'A-Z' },
  { value: '-name', label: 'Z-A' },
];

const platformOptions = ['Web', 'iOS', 'Android', 'Mac', 'Windows', 'Linux', 'API'];

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const initialTab = (searchParams.get('tab') as TabType) || 'search';

  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [tools, setTools] = useState<Tool[]>([]);
  const [workflow, setWorkflow] = useState<RecommendResponse | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [workflowLoading, setWorkflowLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [workflowError, setWorkflowError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedPricing, setSelectedPricing] = useState(searchParams.get('pricing') || '');
  const [selectedPlatform, setSelectedPlatform] = useState(searchParams.get('platform') || '');
  const [selectedSort, setSelectedSort] = useState(searchParams.get('sort') || 'ranking_score');

  const LIMIT = 12;
  const searchDoneRef = useRef<string>('');

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.categories))
      .catch(() => {});
  }, []);

  const fetchSearch = useCallback(async (q: string, pageNum: number) => {
    if (!q) {
      setTools([]);
      setTotal(0);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await searchTools({
        q,
        category: selectedCategory || undefined,
        pricing: selectedPricing || undefined,
        platform: selectedPlatform || undefined,
        sort: selectedSort,
        page: pageNum,
        limit: LIMIT,
      });
      setTools(res.tools || []);
      setTotal(res.total ?? 0);
      setTotalPages(Math.ceil((res.total || 0) / LIMIT) || 1);
    } catch (err) {
      setError('Failed to fetch search results. Please try again.');
      setTools([]);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, selectedPricing, selectedPlatform, selectedSort]);

  const fetchWorkflow = useCallback(async (q: string) => {
    if (!q) return;
    setWorkflowLoading(true);
    setWorkflowError(null);
    try {
      const res = await recommend(q);
      setWorkflow(res);
    } catch (err: any) {
      setWorkflowError(`Could not generate workflow recommendation. Please try again. Error: ${err?.message || err}`);
      setWorkflow(null);
    } finally {
      setWorkflowLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!query) return;
    const cacheKey = `${query}|${selectedCategory}|${selectedPricing}|${selectedPlatform}|${selectedSort}|${page}`;
    if (searchDoneRef.current === cacheKey) return;
    searchDoneRef.current = cacheKey;

    fetchSearch(query, page);

    if (!workflow && !workflowLoading) {
      fetchWorkflow(query);
    }
  }, [query, page, selectedCategory, selectedPricing, selectedPlatform, selectedSort, fetchSearch, fetchWorkflow, workflow, workflowLoading]);

  const handleSearch = (newQuery: string) => {
    setPage(1);
    setWorkflow(null);
    searchDoneRef.current = '';
    const params = new URLSearchParams();
    params.set('q', newQuery);
    if (activeTab !== 'search') params.set('tab', activeTab);
    router.push(`/search?${params.toString()}`);
  };

  const handleFilterChange = () => {
    setPage(1);
    searchDoneRef.current = '';
  };

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    if (tab === 'workflow' && !workflow && query) {
      fetchWorkflow(query);
    }
  };

  const hasActiveFilters = selectedCategory || selectedPricing || selectedPlatform;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search header */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <SearchBar
            size="small"
            defaultValue={query}
            onSearch={handleSearch}
            placeholder="Search tools or describe your task..."
          />

          {/* Tabs */}
          <div className="flex items-center gap-6 mt-3 border-b border-gray-200">
            <button
              onClick={() => handleTabChange('search')}
              className={clsx(
                'flex items-center gap-2 pb-2.5 text-sm font-medium transition-colors -mb-px',
                activeTab === 'search'
                  ? 'border-b-2 border-primary-700 text-primary-700'
                  : 'text-gray-500 hover:text-gray-700 border-b-2 border-transparent'
              )}
            >
              <SearchIcon className="w-4 h-4" />
              Search Results
              {total > 0 && (
                <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
                  {total}
                </span>
              )}
            </button>
            <button
              onClick={() => handleTabChange('workflow')}
              className={clsx(
                'flex items-center gap-2 pb-2.5 text-sm font-medium transition-colors -mb-px',
                activeTab === 'workflow'
                  ? 'border-b-2 border-primary-700 text-primary-700'
                  : 'text-gray-500 hover:text-gray-700 border-b-2 border-transparent'
              )}
            >
              <Zap className="w-4 h-4" />
              Workflow
              {workflowLoading && (
                <span className="inline-block w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Search tab */}
        {activeTab === 'search' && (
          <div className="flex gap-6">
            {/* Sidebar filters - desktop */}
            <aside className="hidden lg:block w-56 flex-shrink-0">
              <div className="bg-white rounded-xl border border-gray-200 p-4 sticky top-40">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 text-sm">Filters</h3>
                  {hasActiveFilters && (
                    <button
                      onClick={() => {
                        setSelectedCategory('');
                        setSelectedPricing('');
                        setSelectedPlatform('');
                        handleFilterChange();
                      }}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {/* Category filter */}
                <div className="mb-4">
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
                    Category
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value);
                      handleFilterChange();
                    }}
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-700 bg-white"
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Pricing filter */}
                <div className="mb-4">
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
                    Pricing
                  </label>
                  <div className="space-y-1.5">
                    {pricingOptions.map((opt) => (
                      <label key={opt.value} className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="radio"
                          name="pricing"
                          value={opt.value}
                          checked={selectedPricing === opt.value}
                          onChange={(e) => {
                            setSelectedPricing(e.target.value);
                            handleFilterChange();
                          }}
                          className="w-3.5 h-3.5 accent-primary-700"
                        />
                        <span className="text-sm text-gray-700 group-hover:text-gray-900">
                          {opt.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Platform filter */}
                <div className="mb-4">
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
                    Platform
                  </label>
                  <div className="space-y-1.5">
                    {platformOptions.map((p) => (
                      <label key={p} className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={selectedPlatform === p}
                          onChange={(e) => {
                            setSelectedPlatform(e.target.checked ? p : '');
                            handleFilterChange();
                          }}
                          className="w-3.5 h-3.5 rounded accent-primary-700"
                        />
                        <span className="text-sm text-gray-700 group-hover:text-gray-900">{p}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
                    Sort By
                  </label>
                  <select
                    value={selectedSort}
                    onChange={(e) => {
                      setSelectedSort(e.target.value);
                      handleFilterChange();
                    }}
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-700 bg-white"
                  >
                    {sortOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </aside>

            {/* Main content */}
            <div className="flex-1 min-w-0">
              {/* Mobile filter bar */}
              <div className="flex items-center justify-between gap-3 mb-4 lg:hidden">
                <button
                  onClick={() => setFiltersOpen(!filtersOpen)}
                  className={clsx(
                    'flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg border transition-colors',
                    hasActiveFilters
                      ? 'border-primary-700 text-primary-700 bg-primary-50'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  )}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  Filters
                  {hasActiveFilters && (
                    <span className="bg-primary-700 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                      !
                    </span>
                  )}
                </button>
                <select
                  value={selectedSort}
                  onChange={(e) => {
                    setSelectedSort(e.target.value);
                    handleFilterChange();
                  }}
                  className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-700 bg-white"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Mobile filters panel */}
              {filtersOpen && (
                <div className="lg:hidden bg-white rounded-xl border border-gray-200 p-4 mb-4 animate-slide-down">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Category</label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => { setSelectedCategory(e.target.value); handleFilterChange(); }}
                        className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white"
                      >
                        <option value="">All</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.slug}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Pricing</label>
                      <select
                        value={selectedPricing}
                        onChange={(e) => { setSelectedPricing(e.target.value); handleFilterChange(); }}
                        className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white"
                      >
                        {pricingOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Results info */}
              {query && !loading && (
                <div className="flex items-center justify-between mb-4">
                  {total === 0 && tools.length > 0 ? (
                    <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 w-full">
                      No exact matches for <span className="font-semibold">&quot;{query}&quot;</span> — showing popular tools instead.
                    </p>
                  ) : (
                    <p className="text-sm text-gray-600">
                      {total > 0
                        ? `Showing ${(page - 1) * LIMIT + 1}–${Math.min(page * LIMIT, total)} of ${total} results for `
                        : 'No results for '}
                      <span className="font-semibold text-gray-900">&quot;{query}&quot;</span>
                    </p>
                  )}
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </div>
              )}

              {!query && (
                <div className="text-center py-16">
                  <SearchIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-1">Start searching</h3>
                  <p className="text-sm text-gray-500">Enter a search query to find AI tools.</p>
                </div>
              )}

              <ToolGrid
                tools={tools}
                loading={loading}
                skeletonCount={LIMIT}
                emptyTitle="No tools found"
                emptyDescription={`Try different keywords or remove some filters for "${query}".`}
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
          </div>
        )}

        {/* Workflow tab */}
        {activeTab === 'workflow' && (
          <div>
            {workflowLoading && <WorkflowSkeleton />}
            {workflowError && !workflowLoading && (
              <div className="flex items-start gap-3 text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-4">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Workflow unavailable</p>
                  <p className="text-sm mt-0.5">{workflowError}</p>
                </div>
              </div>
            )}
            {!workflowLoading && !workflowError && !workflow && query && (
              <div className="text-center py-16">
                <Zap className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-1">Generating workflow...</h3>
                <p className="text-sm text-gray-500">Analyzing your query to create a personalized recommendation.</p>
              </div>
            )}
            {!workflowLoading && workflow && (
              <WorkflowView response={workflow} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
