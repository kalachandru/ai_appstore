'use client';

import React from 'react';
import { Search } from 'lucide-react';
import type { Tool } from '@/lib/types';
import ToolCard from './ToolCard';
import { ToolGridSkeleton } from '@/components/ui/LoadingSkeleton';

interface ToolGridProps {
  tools: Tool[];
  loading?: boolean;
  bookmarkedIds?: Set<string>;
  onBookmarkToggle?: (toolId: string, bookmarked: boolean) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  skeletonCount?: number;
}

export default function ToolGrid({
  tools,
  loading = false,
  bookmarkedIds = new Set(),
  onBookmarkToggle,
  emptyTitle = 'No tools found',
  emptyDescription = 'Try adjusting your search or filters to find what you are looking for.',
  skeletonCount = 9,
}: ToolGridProps) {
  if (loading) {
    return <ToolGridSkeleton count={skeletonCount} />;
  }

  if (tools.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Search className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{emptyTitle}</h3>
        <p className="text-sm text-gray-500 max-w-sm">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {tools.map((tool) => (
        <ToolCard
          key={tool.id}
          tool={tool}
          isBookmarked={bookmarkedIds.has(tool.id)}
          onBookmarkToggle={onBookmarkToggle}
        />
      ))}
    </div>
  );
}
