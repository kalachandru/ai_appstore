'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Folder, Wrench, X, Loader2, TrendingUp } from 'lucide-react';
import clsx from 'clsx';
import { autocomplete } from '@/lib/api';

type SuggestionType = 'tool' | 'category' | 'query';

interface Suggestion {
  type: SuggestionType;
  text: string;
  slug?: string;
  icon?: string;
}

interface SearchBarProps {
  size?: 'large' | 'small';
  defaultValue?: string;
  onSearch?: (query: string) => void;
  placeholder?: string;
  mode?: 'search' | 'recommend' | 'both';
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export default function SearchBar({
  size = 'large',
  defaultValue = '',
  onSearch,
  placeholder = "Describe your task, e.g. 'Design a mobile app UI'",
  mode = 'both',
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    setQuery(defaultValue);
  }, [defaultValue]);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    autocomplete(debouncedQuery)
      .then((res) => {
        if (!cancelled) {
          setSuggestions(res.suggestions || []);
          setOpen(true);
          setActiveIndex(-1);
        }
      })
      .catch(() => {
        if (!cancelled) setSuggestions([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = useCallback(
    (searchQuery: string) => {
      if (!searchQuery.trim()) return;
      setOpen(false);
      setFocused(false);
      if (onSearch) {
        onSearch(searchQuery.trim());
      } else if (mode === 'recommend') {
        router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}&tab=workflow`);
      } else {
        router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      }
    },
    [router, onSearch, mode]
  );

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      const s = suggestions[activeIndex];
      if (s.type === 'category' && s.slug) {
        router.push(`/categories/${s.slug}`);
      } else if (s.type === 'tool' && s.slug) {
        router.push(`/tools/${s.slug}`);
      } else {
        handleSubmit(s.text);
      }
    } else {
      handleSubmit(query);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const handleSuggestionClick = (s: Suggestion) => {
    setQuery(s.text);
    setOpen(false);
    if (s.type === 'category' && s.slug) {
      router.push(`/categories/${s.slug}`);
    } else if (s.type === 'tool' && s.slug) {
      router.push(`/tools/${s.slug}`);
    } else {
      handleSubmit(s.text);
    }
  };

  const getSuggestionIcon = (type: SuggestionType) => {
    switch (type) {
      case 'category':
        return <Folder className="w-4 h-4 text-primary-700" />;
      case 'tool':
        return <Wrench className="w-4 h-4 text-gray-500" />;
      default:
        return <TrendingUp className="w-4 h-4 text-gray-400" />;
    }
  };

  const categorySuggestions = suggestions.filter((s) => s.type === 'category');
  const toolSuggestions = suggestions.filter((s) => s.type === 'tool');
  const querySuggestions = suggestions.filter((s) => s.type === 'query');

  const isLarge = size === 'large';

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleFormSubmit}>
        <div
          className={clsx(
            'flex items-center gap-2 bg-white border-2 rounded-xl transition-all duration-200',
            focused
              ? 'border-primary-700 shadow-lg shadow-primary-700/10'
              : 'border-gray-200 hover:border-gray-300',
            isLarge ? 'px-4 py-3' : 'px-3 py-2'
          )}
        >
          <Search
            className={clsx(
              'flex-shrink-0 text-gray-400',
              isLarge ? 'w-5 h-5' : 'w-4 h-4'
            )}
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              setFocused(true);
              if (suggestions.length > 0) setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={clsx(
              'flex-1 bg-transparent outline-none text-gray-900 placeholder-gray-400',
              isLarge ? 'text-base sm:text-lg' : 'text-sm'
            )}
          />
          {loading && (
            <Loader2 className="w-4 h-4 text-gray-400 animate-spin flex-shrink-0" />
          )}
          {query && !loading && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSuggestions([]);
                setOpen(false);
                inputRef.current?.focus();
              }}
              className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            className={clsx(
              'flex-shrink-0 font-medium text-white bg-primary-700 hover:bg-primary-800 rounded-lg transition-colors',
              isLarge ? 'px-5 py-2 text-sm' : 'px-3 py-1.5 text-xs'
            )}
          >
            Search
          </button>
        </div>
      </form>

      {/* Autocomplete dropdown */}
      {open && suggestions.length > 0 && (
        <div className="autocomplete-dropdown">
          {categorySuggestions.length > 0 && (
            <div>
              <p className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50">
                Categories
              </p>
              {categorySuggestions.map((s, idx) => {
                const globalIdx = suggestions.indexOf(s);
                return (
                  <button
                    key={`cat-${idx}`}
                    type="button"
                    onClick={() => handleSuggestionClick(s)}
                    className={clsx(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors',
                      activeIndex === globalIdx
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    {getSuggestionIcon(s.type)}
                    <span>{s.text}</span>
                  </button>
                );
              })}
            </div>
          )}
          {toolSuggestions.length > 0 && (
            <div>
              <p className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50">
                Tools
              </p>
              {toolSuggestions.map((s, idx) => {
                const globalIdx = suggestions.indexOf(s);
                return (
                  <button
                    key={`tool-${idx}`}
                    type="button"
                    onClick={() => handleSuggestionClick(s)}
                    className={clsx(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors',
                      activeIndex === globalIdx
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    {getSuggestionIcon(s.type)}
                    <span>{s.text}</span>
                  </button>
                );
              })}
            </div>
          )}
          {querySuggestions.length > 0 && (
            <div>
              {querySuggestions.map((s, idx) => {
                const globalIdx = suggestions.indexOf(s);
                return (
                  <button
                    key={`q-${idx}`}
                    type="button"
                    onClick={() => handleSuggestionClick(s)}
                    className={clsx(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors',
                      activeIndex === globalIdx
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    {getSuggestionIcon(s.type)}
                    <span>{s.text}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
