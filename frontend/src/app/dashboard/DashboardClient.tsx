'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  Bookmark,
  Star,
  Clock,
  Edit2,
  Trash2,
  ExternalLink,
  AlertCircle,
  Loader2,
  BookOpen,
  Activity,
} from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '@/lib/auth';
import { getBookmarks, removeBookmark, getActivity, getUserReviews } from '@/lib/api';
import type { Bookmark as BookmarkType, ActivityEvent, UserReview } from '@/lib/types';
import ToolGrid from '@/components/tools/ToolGrid';
import StarRating from '@/components/ui/StarRating';
import EditProfileModal from '@/components/dashboard/EditProfileModal';

type TabId = 'bookmarks' | 'reviews' | 'activity';

function ProfileSection({
  user,
  onEditClick,
}: {
  user: { display_name: string; email: string; avatar_url: string | null; role: string };
  onEditClick: () => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-700 to-secondary-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0 overflow-hidden">
          {user.avatar_url ? (
            <img src={user.avatar_url} alt={user.display_name} className="w-full h-full object-cover" />
          ) : (
            user.display_name.charAt(0).toUpperCase()
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-gray-900">{user.display_name}</h2>
            <span className="text-xs bg-primary-100 text-primary-800 px-2 py-0.5 rounded-full font-medium capitalize">
              {user.role}
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-0.5">{user.email}</p>
        </div>
        <button
          onClick={onEditClick}
          className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 border border-gray-200 hover:border-gray-300 px-3 py-1.5 rounded-lg transition-colors"
        >
          <Edit2 className="w-3.5 h-3.5" />
          Edit Profile
        </button>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab') as TabId | null;

  const [activeTab, setActiveTab] = useState<TabId>(tabParam || 'bookmarks');
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>([]);
  const [reviews, setReviews] = useState<UserReview[]>([]);
  const [activityEvents, setActivityEvents] = useState<ActivityEvent[]>([]);
  const [bookmarksLoading, setBookmarksLoading] = useState(false);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [activityLoading, setActivityLoading] = useState(false);
  const [error, setError] = useState('');
  const [showEditProfile, setShowEditProfile] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login?redirect=/dashboard');
    }
  }, [user, authLoading, router]);

  const loadBookmarks = useCallback(async () => {
    if (!user) return;
    setBookmarksLoading(true);
    setError('');
    try {
      const res = await getBookmarks();
      setBookmarks(res.bookmarks || []);
    } catch {
      setError('Failed to load bookmarks.');
    } finally {
      setBookmarksLoading(false);
    }
  }, [user]);

  const loadActivity = useCallback(async () => {
    if (!user) return;
    setActivityLoading(true);
    try {
      const res = await getActivity();
      setActivityEvents(res.events || []);
    } catch {
      // Activity is optional; show empty state rather than an error
      setActivityEvents([]);
    } finally {
      setActivityLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadBookmarks();
    }
  }, [user, loadBookmarks]);

  const loadReviews = useCallback(async () => {
    if (!user) return;
    setReviewsLoading(true);
    try {
      const data = await getUserReviews();
      setReviews(data);
    } catch {
      setError('Failed to load reviews.');
    } finally {
      setReviewsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user && activeTab === 'activity' && activityEvents.length === 0) {
      loadActivity();
    }
    if (user && activeTab === 'reviews' && reviews.length === 0) {
      loadReviews();
    }
  }, [user, activeTab, activityEvents.length, reviews.length, loadActivity, loadReviews]);

  const handleRemoveBookmark = async (toolId: string) => {
    try {
      await removeBookmark(toolId);
      setBookmarks((prev) => prev.filter((b) => b.tool_id !== toolId));
    } catch {
      setError('Failed to remove bookmark.');
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary-700" />
      </div>
    );
  }

  if (!user) return null;

  const tabs: { id: TabId; label: string; icon: React.ElementType; count?: number }[] = [
    { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark, count: bookmarks.length },
    { id: 'reviews', label: 'My Reviews', icon: Star, count: reviews.length || undefined },
    { id: 'activity', label: 'Activity', icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your bookmarks, reviews, and activity.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Profile */}
        <ProfileSection user={user} onEditClick={() => setShowEditProfile(true)} />

        {/* Edit Profile Modal */}
        {showEditProfile && (
          <EditProfileModal
            user={user}
            onClose={() => setShowEditProfile(false)}
            onSaved={() => {
              setShowEditProfile(false);
              // Refresh user from auth context happens via page reload or auth refresh
              window.location.reload();
            }}
          />
        )}

        {error && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="flex border-b border-gray-200 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  'flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors whitespace-nowrap -mb-px flex-shrink-0',
                  activeTab === tab.id
                    ? 'border-b-2 border-primary-700 text-primary-700'
                    : 'text-gray-500 hover:text-gray-700 border-b-2 border-transparent'
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="bg-gray-100 text-gray-600 text-xs px-1.5 py-0.5 rounded-full">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="p-5">
            {/* Bookmarks tab */}
            {activeTab === 'bookmarks' && (
              <div>
                {bookmarksLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-primary-700" />
                  </div>
                ) : bookmarks.length === 0 ? (
                  <div className="text-center py-12">
                    <Bookmark className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="font-semibold text-gray-900 mb-2">No bookmarks yet</h3>
                    <p className="text-sm text-gray-500 mb-4">
                      Save tools you&apos;re interested in to find them easily later.
                    </p>
                    <Link
                      href="/search"
                      className="inline-flex items-center gap-2 bg-primary-700 text-white font-medium px-4 py-2 rounded-lg hover:bg-primary-800 transition-colors text-sm"
                    >
                      Browse AI Tools
                    </Link>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-sm text-gray-500">{bookmarks.length} saved tools</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {bookmarks.map((bookmark) => (
                        <div key={bookmark.id} className="border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-colors">
                          <div className="flex items-start gap-3 mb-2">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-700 to-secondary-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                              {bookmark.tool.logo_url ? (
                                <img src={bookmark.tool.logo_url} alt={bookmark.tool.name} className="w-full h-full object-contain rounded-lg" />
                              ) : (
                                bookmark.tool.name.charAt(0)
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <Link
                                href={`/tools/${bookmark.tool.slug}`}
                                className="font-semibold text-sm text-gray-900 hover:text-primary-700 transition-colors block truncate"
                              >
                                {bookmark.tool.name}
                              </Link>
                              <p className="text-xs text-gray-500 truncate">{bookmark.tool.tagline}</p>
                            </div>
                          </div>

                          {bookmark.notes && (
                            <p className="text-xs text-gray-600 bg-gray-50 rounded-lg p-2 mb-2 italic">
                              &quot;{bookmark.notes}&quot;
                            </p>
                          )}

                          <div className="flex gap-2 mt-2">
                            <Link
                              href={`/tools/${bookmark.tool.slug}`}
                              className="flex-1 text-center text-xs font-medium text-primary-700 hover:bg-primary-50 border border-primary-200 py-1.5 rounded-lg transition-colors"
                            >
                              View Tool
                            </Link>
                            <button
                              onClick={() => handleRemoveBookmark(bookmark.tool_id)}
                              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              aria-label="Remove bookmark"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Reviews tab */}
            {activeTab === 'reviews' && (
              <div>
                {reviewsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-primary-700" />
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="font-semibold text-gray-900 mb-2">No reviews yet</h3>
                    <p className="text-sm text-gray-500 mb-4">
                      Share your experience with AI tools you&apos;ve used.
                    </p>
                    <Link
                      href="/search"
                      className="inline-flex items-center gap-2 bg-primary-700 text-white font-medium px-4 py-2 rounded-lg hover:bg-primary-800 transition-colors text-sm"
                    >
                      Find Tools to Review
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-gray-500 mb-2">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
                    {reviews.map((review) => (
                      <div key={review.id} className="border border-gray-200 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-500 flex-shrink-0 overflow-hidden">
                            {review.tool_logo_url ? (
                              <img src={review.tool_logo_url} alt={review.tool_name} className="w-full h-full object-cover" />
                            ) : (
                              review.tool_name.charAt(0)
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <Link
                                href={`/tools/${review.tool_slug}`}
                                className="font-semibold text-sm text-gray-900 hover:text-primary-700 transition-colors"
                              >
                                {review.tool_name}
                              </Link>
                              <span className="text-xs text-gray-400 flex-shrink-0">
                                {new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 mt-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`}
                                />
                              ))}
                            </div>
                            {review.title && (
                              <p className="text-sm font-medium text-gray-800 mt-1">{review.title}</p>
                            )}
                            {review.body && (
                              <p className="text-sm text-gray-600 mt-0.5 line-clamp-2">{review.body}</p>
                            )}
                            {review.helpful_count > 0 && (
                              <p className="text-xs text-gray-400 mt-1">{review.helpful_count} people found this helpful</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Activity tab */}
            {activeTab === 'activity' && (
              <div>
                {activityLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-primary-700" />
                  </div>
                ) : activityEvents.length === 0 ? (
                  <div className="text-center py-12">
                    <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="font-semibold text-gray-900 mb-2">No activity yet</h3>
                    <p className="text-sm text-gray-500">
                      Your activity will appear here as you use the platform.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activityEvents.map((event, idx) => (
                      <div key={event.id || idx} className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0">
                        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Activity className="w-4 h-4 text-primary-700" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-700">{event.description}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {new Date(event.created_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
