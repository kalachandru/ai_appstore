'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, ExternalLink, CheckCircle, Star, Flame } from 'lucide-react';
import clsx from 'clsx';
import type { Tool } from '@/lib/types';
import Badge from '@/components/ui/Badge';
import { addBookmark, removeBookmark } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';

interface ToolCardProps {
  tool: Tool;
  isBookmarked?: boolean;
  onBookmarkToggle?: (toolId: string, bookmarked: boolean) => void;
}

const pricingConfig: Record<string, { label: string; variant: 'success' | 'info' | 'default' | 'purple' }> = {
  free: { label: 'Free', variant: 'success' },
  freemium: { label: 'Freemium', variant: 'info' },
  paid: { label: 'Paid', variant: 'default' },
  enterprise: { label: 'Enterprise', variant: 'purple' },
  contact: { label: 'Contact', variant: 'default' },
};

export default function ToolCard({ tool, isBookmarked = false, onBookmarkToggle }: ToolCardProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(isBookmarked);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  const pricing = pricingConfig[tool.pricing_model] || { label: tool.pricing_model, variant: 'default' as const };
  // pg returns NUMERIC columns as strings — parse to number to avoid .toFixed() crashes
  const avgRating = parseFloat(String(tool.avg_rating || 0));
  const totalReviews = parseInt(String(tool.total_reviews || 0), 10);

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      router.push('/auth/login');
      return;
    }

    setBookmarkLoading(true);
    try {
      if (bookmarked) {
        await removeBookmark(tool.id);
        setBookmarked(false);
        onBookmarkToggle?.(tool.id, false);
      } else {
        await addBookmark(tool.id);
        setBookmarked(true);
        onBookmarkToggle?.(tool.id, true);
      }
    } catch (err) {
      console.error('Bookmark error:', err);
    } finally {
      setBookmarkLoading(false);
    }
  };

  const handleVisit = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    window.open(tool.website_url, '_blank', 'noopener,noreferrer');
  };

  const topFeatures = (tool.features || []).slice(0, 3);
  const initials = tool.name.charAt(0).toUpperCase();

  const isTrending = totalReviews >= 5 && avgRating >= 4.0;

  return (
    <Link href={`/tools/${tool.slug}`} className="block group">
      <div className="tool-card card p-5 h-full flex flex-col cursor-pointer relative overflow-hidden">
        {/* Editor's Pick ribbon */}
        {tool.is_editor_pick && (
          <div className="absolute top-3 left-0 bg-amber-400 text-amber-900 text-[10px] font-bold px-2.5 py-0.5 rounded-r-full flex items-center gap-1 z-10 shadow-sm">
            ★ Editor&apos;s Pick
          </div>
        )}
        {/* Trending badge */}
        {!tool.is_editor_pick && isTrending && (
          <div className="absolute top-3 left-0 bg-orange-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-r-full flex items-center gap-1 z-10 shadow-sm">
            <Flame className="w-2.5 h-2.5" /> Trending
          </div>
        )}
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          {/* Logo */}
          <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-primary-700 to-secondary-600 flex items-center justify-center">
            {tool.logo_url ? (
              <img
                src={tool.logo_url}
                alt={`${tool.name} logo`}
                className="w-full h-full object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  target.nextElementSibling?.classList.remove('hidden');
                }}
              />
            ) : null}
            <span className={clsx('text-white font-bold text-lg', tool.logo_url && 'hidden')}>
              {initials}
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="font-semibold text-gray-900 text-sm leading-tight group-hover:text-primary-700 transition-colors">
                {tool.name}
              </h3>
              {tool.is_verified && (
                <CheckCircle className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
              )}
            </div>
            {tool.category_name && (
              <p className="text-xs text-gray-500 mt-0.5">{tool.category_name}</p>
            )}
          </div>
        </div>

        {/* Tagline */}
        <p className="text-sm text-gray-600 line-clamp-2 mb-3 flex-grow-0">
          {tool.tagline || tool.description}
        </p>

        {/* Badges */}
        <div className="flex items-center gap-2 flex-wrap mb-3">
          <Badge variant={pricing.variant} size="sm">
            {pricing.label}
          </Badge>
          {tool.api_available && (
            <Badge variant="info" size="sm">API</Badge>
          )}
        </div>

        {/* Rating */}
        {avgRating > 0 && (
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={clsx(
                    'w-3.5 h-3.5',
                    star <= Math.round(avgRating)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-gray-200 fill-gray-200'
                  )}
                />
              ))}
            </div>
            <span className="text-xs font-medium text-gray-700">{avgRating.toFixed(1)}</span>
            {totalReviews > 0 && (
              <span className="text-xs text-gray-400">({totalReviews})</span>
            )}
          </div>
        )}

        {/* Features */}
        {topFeatures.length > 0 && (
          <ul className="space-y-1 mb-4 flex-1">
            {topFeatures.map((feature, i) => (
              <li key={i} className="flex items-start gap-1.5 text-xs text-gray-600">
                <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0 mt-0.5" />
                <span className="line-clamp-1">{feature}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-3 border-t border-gray-100 mt-auto">
          <button
            onClick={handleVisit}
            className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-white bg-primary-700 hover:bg-primary-800 py-2 px-3 rounded-lg transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Visit
          </button>
          <button
            onClick={handleBookmark}
            disabled={bookmarkLoading}
            className={clsx(
              'p-2 rounded-lg border transition-colors flex-shrink-0',
              bookmarked
                ? 'border-red-200 bg-red-50 text-red-500 hover:bg-red-100'
                : 'border-gray-200 text-gray-400 hover:text-gray-600 hover:bg-gray-50'
            )}
            aria-label={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
          >
            <Heart
              className={clsx('w-4 h-4', bookmarked && 'fill-current')}
            />
          </button>
        </div>
      </div>
    </Link>
  );
}
