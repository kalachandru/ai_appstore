'use client';

import React, { useState } from 'react';
import { ExternalLink, Heart, GitCompare, Share2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { Tool } from '@/lib/types';
import { addBookmark, removeBookmark, logActivity } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import clsx from 'clsx';
import ComparePickerModal from '@/components/tools/ComparePickerModal';

export default function ToolActionButtons({ tool }: { tool: Tool }) {
  const { user } = useAuth();
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showCompare, setShowCompare] = useState(false);

  const handleVisit = () => {
    logActivity({
      type: 'tool_visit',
      tool_id: tool.id,
      metadata: { slug: tool.slug },
    }).catch(() => {});
    window.open(tool.website_url, '_blank', 'noopener,noreferrer');
  };

  const handleBookmark = async () => {
    if (!user) {
      router.push('/auth/login');
      return;
    }
    setBookmarkLoading(true);
    try {
      if (bookmarked) {
        await removeBookmark(tool.id);
        setBookmarked(false);
      } else {
        await addBookmark(tool.id);
        setBookmarked(true);
      }
    } catch {
      // handle error
    } finally {
      setBookmarkLoading(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 mt-4">
        <button
          onClick={handleVisit}
          className="flex items-center gap-2 bg-primary-700 hover:bg-primary-800 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm"
        >
          <ExternalLink className="w-4 h-4" />
          Visit Website
        </button>

        <button
          onClick={handleBookmark}
          disabled={bookmarkLoading}
          className={clsx(
            'flex items-center gap-2 font-medium px-4 py-2.5 rounded-xl transition-colors text-sm border',
            bookmarked
              ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100'
              : 'border-gray-200 text-gray-700 hover:bg-gray-50'
          )}
        >
          <Heart className={clsx('w-4 h-4', bookmarked && 'fill-current')} />
          {bookmarked ? 'Saved' : 'Save'}
        </button>

        <button
          onClick={() => setShowCompare(true)}
          className="flex items-center gap-2 font-medium px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors text-sm"
        >
          <GitCompare className="w-4 h-4" />
          Compare
        </button>

        <button
          onClick={handleShare}
          className="flex items-center gap-2 font-medium px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors text-sm"
        >
          <Share2 className="w-4 h-4" />
          {copied ? 'Copied!' : 'Share'}
        </button>
      </div>

      {showCompare && (
        <ComparePickerModal tool={tool} onClose={() => setShowCompare(false)} />
      )}
    </>
  );
}
