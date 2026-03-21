'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Plus,
  Share2,
  Check,
  AlertCircle,
  ChevronRight,
  Search,
  Loader2,
} from 'lucide-react';
import ComparisonTable from '@/components/tools/ComparisonTable';
import ClaudeTakePanel from '@/components/tools/ClaudeTakePanel';
import SearchBar from '@/components/search/SearchBar';
import {
  getToolBySlug,
  createComparison,
  getComparison,
  searchTools,
  getTools,
} from '@/lib/api';
import type { Tool } from '@/lib/types';

export default function ComparePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const toolsParam = searchParams.get('tools');
  const slugParam = searchParams.get('slug');

  const [tools, setTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sharing, setSharing] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);
  const [showAddSearch, setShowAddSearch] = useState(false);
  const [searchResults, setSearchResults] = useState<Tool[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadTools = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (slugParam) {
        const comparison = await getComparison(slugParam);
        setTools(comparison.tools || []);
      } else if (toolsParam) {
        const ids = toolsParam.split(',').filter(Boolean).slice(0, 4);
        const toolPromises = ids.map((id) =>
          getToolBySlug(id).catch((err) => {
            console.error(`Failed to load tool "${id}":`, err);
            return null;
          })
        );
        const results = await Promise.all(toolPromises);
        const loaded = results.filter((t): t is Tool => t !== null);
        if (loaded.length === 0 && ids.length > 0) {
          setError('Could not load the selected tools. The server may be starting up — please try again in a moment.');
        }
        setTools(loaded);
      } else {
        setTools([]);
      }
    } catch (err) {
      setError('Failed to load tools for comparison.');
    } finally {
      setLoading(false);
    }
  }, [slugParam, toolsParam]);

  useEffect(() => {
    loadTools();
  }, [loadTools]);

  const handleRemoveTool = (toolId: string) => {
    const updated = tools.filter((t) => t.id !== toolId);
    setTools(updated);
    if (updated.length > 0) {
      const slugs = updated.map((t) => t.slug).join(',');
      router.replace(`/compare?tools=${slugs}`, { scroll: false });
    } else {
      router.replace('/compare', { scroll: false });
    }
  };

  const handleShare = async () => {
    if (tools.length < 2) return;
    setSharing(true);
    try {
      const comparison = await createComparison(tools.map((t) => t.id));
      const shareUrl = `${window.location.origin}/compare?slug=${comparison.slug}`;
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setShareSuccess(true);
        setTimeout(() => setShareSuccess(false), 3000);
      }
    } catch {
      // fallback: copy current URL
      try {
        await navigator.clipboard.writeText(window.location.href);
        setShareSuccess(true);
        setTimeout(() => setShareSuccess(false), 3000);
      } catch {
        // ignore
      }
    } finally {
      setSharing(false);
    }
  };

  const handleSearchForAdd = async (q: string) => {
    if (!q.trim()) return;
    setSearchQuery(q);
    setSearchLoading(true);
    try {
      const res = await searchTools({ q, limit: 8 });
      setSearchResults((res.tools || []).filter((t) => !tools.find((ct) => ct.id === t.id)));
    } catch {
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleAddTool = (tool: Tool) => {
    if (tools.length >= 4) return;
    if (tools.find((t) => t.id === tool.id)) return;
    const updated = [...tools, tool];
    setTools(updated);
    setShowAddSearch(false);
    setSearchResults([]);
    const slugs = updated.map((t) => t.slug).join(',');
    router.replace(`/compare?tools=${slugs}`, { scroll: false });
  };

  useEffect(() => {
    // Initial search results on open
    if (showAddSearch && searchResults.length === 0 && !searchLoading) {
      getTools({ limit: 8 })
        .then((res) => setSearchResults((res.tools || []).filter((t) => !tools.find((ct) => ct.id === t.id))))
        .catch(() => {});
    }
  }, [showAddSearch]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-3">
            <Link href="/" className="hover:text-gray-700">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-gray-900 font-medium">Compare Tools</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Compare AI Tools</h1>
              <p className="text-gray-500 mt-1 text-sm">
                Select up to 4 tools to compare side by side.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {tools.length >= 2 && (
                <button
                  onClick={handleShare}
                  disabled={sharing}
                  className="flex items-center gap-2 text-sm font-medium border border-gray-200 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg transition-colors"
                >
                  {sharing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : shareSuccess ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                  {shareSuccess ? 'Copied!' : 'Share Comparison'}
                </button>
              )}

              {tools.length < 4 && (
                <button
                  onClick={() => setShowAddSearch(!showAddSearch)}
                  className="flex items-center gap-2 text-sm font-medium bg-primary-700 hover:bg-primary-800 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Tool
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Add tool search panel */}
        {showAddSearch && (
          <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6 animate-slide-down">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm">Search for a tool to add</h3>
            <SearchBar
              size="small"
              placeholder="Search by tool name..."
              onSearch={handleSearchForAdd}
            />

            {searchLoading && (
              <div className="flex justify-center py-4">
                <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
              </div>
            )}

            {!searchLoading && searchResults.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
                {searchResults.map((tool) => (
                  <button
                    key={tool.id}
                    onClick={() => handleAddTool(tool)}
                    className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-primary-700/40 hover:bg-primary-50 transition-all text-left group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-700 to-secondary-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {tool.logo_url ? (
                        <img src={tool.logo_url} alt={tool.name} className="w-full h-full object-contain rounded-lg" />
                      ) : (
                        tool.name.charAt(0)
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 group-hover:text-primary-700 truncate">
                        {tool.name}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{tool.category_name}</p>
                    </div>
                    <Plus className="w-4 h-4 text-gray-400 group-hover:text-primary-700 flex-shrink-0 ml-auto" />
                  </button>
                ))}
              </div>
            )}

            {!searchLoading && searchResults.length === 0 && searchQuery && (
              <p className="text-sm text-gray-500 py-4 text-center">
                No tools found for &quot;{searchQuery}&quot;
              </p>
            )}
          </div>
        )}

        {error && (
          <div className="flex items-center justify-between gap-2 text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
            <button
              onClick={loadTools}
              className="text-sm font-medium underline whitespace-nowrap"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary-700" />
          </div>
        ) : (
          <>
            {tools.length === 0 && (
              <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No tools selected</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Add at least 2 tools to start comparing.
                </p>
                <button
                  onClick={() => setShowAddSearch(true)}
                  className="inline-flex items-center gap-2 bg-primary-700 hover:bg-primary-800 text-white font-medium px-5 py-2.5 rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Tools to Compare
                </button>
              </div>
            )}

            {tools.length === 1 && (
              <div className="mb-4">
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center gap-2 text-sm text-amber-700 mb-4">
                  <AlertCircle className="w-4 h-4" />
                  Add at least one more tool to start comparing.
                </div>
              </div>
            )}

            {tools.length >= 1 && (
              <>
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  <ComparisonTable
                    tools={tools}
                    onRemoveTool={handleRemoveTool}
                    onAddTool={tools.length < 4 ? () => setShowAddSearch(true) : undefined}
                  />
                </div>
                <ClaudeTakePanel tools={tools} />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
