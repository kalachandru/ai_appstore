'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { X, Search, GitCompare, Loader2, ArrowRight } from 'lucide-react';
import { searchTools, getTools } from '@/lib/api';
import type { Tool } from '@/lib/types';

interface Props {
  tool: Tool;
  onClose: () => void;
}

export default function ComparePickerModal({ tool, onClose }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load popular tools on open
  useEffect(() => {
    inputRef.current?.focus();
    setLoading(true);
    getTools({ limit: 8 })
      .then((res) => setResults((res.tools || []).filter((t) => t.id !== tool.id)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [tool.id]);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) {
      // reset to popular
      setLoading(true);
      getTools({ limit: 8 })
        .then((res) => setResults((res.tools || []).filter((t) => t.id !== tool.id)))
        .catch(() => {})
        .finally(() => setLoading(false));
      return;
    }
    debounceRef.current = setTimeout(() => {
      setLoading(true);
      searchTools({ q: query, limit: 8 })
        .then((res) => setResults((res.tools || []).filter((t) => t.id !== tool.id)))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, tool.id]);

  const handleSelect = (picked: Tool) => {
    router.push(`/compare?tools=${tool.slug},${picked.slug}`);
    onClose();
  };

  // Close on backdrop click
  const handleBackdrop = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={handleBackdrop}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-primary-700" />
            <span className="font-semibold text-gray-900 text-sm">Compare with...</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current tool chip */}
        <div className="px-5 pt-4 pb-3">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-2 bg-primary-50 border border-primary-200 rounded-lg px-3 py-1.5">
              <div className="w-5 h-5 rounded bg-gradient-to-br from-primary-700 to-secondary-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {tool.name.charAt(0)}
              </div>
              <span className="text-sm font-medium text-primary-900">{tool.name}</span>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span className="text-sm text-gray-400 italic">pick a tool below</span>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search AI tools..."
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700 transition-all"
            />
          </div>
        </div>

        {/* Results */}
        <div className="px-5 pb-5 max-h-72 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
            </div>
          ) : results.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              {query ? `No results for "${query}"` : 'No tools found'}
            </p>
          ) : (
            <div className="space-y-1">
              {!query && (
                <p className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-2">
                  Popular tools
                </p>
              )}
              {results.map((t) => (
                <button
                  key={t.id}
                  onClick={() => handleSelect(t)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-primary-50 hover:border-primary-200 border border-transparent transition-all group text-left"
                >
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-600 font-bold text-sm flex-shrink-0 group-hover:from-primary-100 group-hover:to-primary-200 group-hover:text-primary-700 transition-all">
                    {t.logo_url ? (
                      <img src={t.logo_url} alt={t.name} className="w-full h-full object-contain rounded-lg" />
                    ) : (
                      t.name.charAt(0)
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 group-hover:text-primary-700 truncate transition-colors">
                      {t.name}
                    </p>
                    <p className="text-xs text-gray-400 truncate">{t.category_name || t.tagline}</p>
                  </div>
                  <span className="text-xs text-gray-400 group-hover:text-primary-700 font-medium shrink-0 transition-colors">
                    Compare →
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
