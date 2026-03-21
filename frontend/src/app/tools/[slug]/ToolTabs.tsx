'use client';

import React, { useState } from 'react';
import { Check, Star, User, ThumbsUp, AlertCircle } from 'lucide-react';
import clsx from 'clsx';
import type { Tool, Review } from '@/lib/types';
import StarRating from '@/components/ui/StarRating';
import ToolGrid from '@/components/tools/ToolGrid';
import { submitReview, markReviewHelpful } from '@/lib/api';
import { useAuth } from '@/lib/auth';

type TabId = 'overview' | 'features' | 'pricing' | 'reviews' | 'alternatives';

interface ToolTabsProps {
  tool: Tool;
  reviews: Review[];
  alternatives: Tool[];
  ratingDistribution: Record<number, number>;
  avgRating: number;
  totalReviews: number;
}

export default function ToolTabs({
  tool,
  reviews: initialReviews,
  alternatives,
  ratingDistribution,
  avgRating,
  totalReviews,
}: ToolTabsProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [reviewForm, setReviewForm] = useState({
    rating: 0,
    title: '',
    body: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const tabs: { id: TabId; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'features', label: 'Features' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'reviews', label: `Reviews (${totalReviews})` },
    { id: 'alternatives', label: 'Alternatives' },
  ];

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewForm.rating === 0) {
      setReviewError('Please select a rating.');
      return;
    }
    if (!reviewForm.title.trim()) {
      setReviewError('Please add a title.');
      return;
    }
    if (reviewForm.body.trim().length < 20) {
      setReviewError('Review body must be at least 20 characters.');
      return;
    }
    setSubmitting(true);
    setReviewError('');
    try {
      const newReview = await submitReview(tool.slug, reviewForm);
      setReviews((prev) => [newReview, ...prev]);
      setReviewSuccess(true);
      setReviewForm({ rating: 0, title: '', body: '' });
    } catch (err: any) {
      setReviewError(err.message || 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      {/* Tab nav */}
      <div className="flex overflow-x-auto border-b border-gray-200 px-4 scrollbar-none">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              'flex-shrink-0 px-4 py-3.5 text-sm font-medium transition-colors whitespace-nowrap -mb-px',
              activeTab === tab.id
                ? 'border-b-2 border-primary-700 text-primary-700'
                : 'text-gray-500 hover:text-gray-700 border-b-2 border-transparent'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-5">
        {/* Overview */}
        {activeTab === 'overview' && (
          <div className="prose prose-sm max-w-none">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{tool.description}</p>

            {tool.platforms && tool.platforms.length > 0 && (
              <div className="mt-5">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Available Platforms</h4>
                <div className="flex flex-wrap gap-2 not-prose">
                  {tool.platforms.map((p) => (
                    <span key={p} className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {tool.integrations && tool.integrations.length > 0 && (
              <div className="mt-5">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">
                  Integrations ({tool.integrations.length})
                </h4>
                <div className="flex flex-wrap gap-2 not-prose">
                  {tool.integrations.map((int) => (
                    <span key={int} className="text-xs border border-gray-200 text-gray-600 px-3 py-1 rounded-full">
                      {int}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Features */}
        {activeTab === 'features' && (
          <div>
            {tool.features && tool.features.length > 0 ? (
              <ul className="space-y-2.5">
                {tool.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-green-600" />
                    </div>
                    <span className="text-sm text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm">No features listed for this tool.</p>
            )}
          </div>
        )}

        {/* Pricing */}
        {activeTab === 'pricing' && (
          <div>
            {tool.pricing_details ? (
              <div className="space-y-6">
                {tool.pricing_details.notes && (
                  <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                    {tool.pricing_details.notes}
                  </p>
                )}

                <div className="flex flex-wrap gap-3 mb-4">
                  {tool.pricing_details.free_tier && (
                    <span className="text-xs bg-green-100 text-green-800 px-3 py-1 rounded-full font-medium">
                      Free tier available
                    </span>
                  )}
                  {tool.pricing_details.trial_available && (
                    <span className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium">
                      {tool.pricing_details.trial_days
                        ? `${tool.pricing_details.trial_days}-day free trial`
                        : 'Free trial available'}
                    </span>
                  )}
                </div>

                {tool.pricing_details.plans && tool.pricing_details.plans.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tool.pricing_details.plans.map((plan, i) => (
                      <div
                        key={i}
                        className={clsx(
                          'border rounded-xl p-4 relative',
                          plan.is_popular
                            ? 'border-primary-700 shadow-sm'
                            : 'border-gray-200'
                        )}
                      >
                        {plan.is_popular && (
                          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-primary-700 text-white text-xs font-medium px-3 py-0.5 rounded-full">
                            Most Popular
                          </span>
                        )}
                        <h4 className="font-semibold text-gray-900 text-sm">{plan.name}</h4>
                        {plan.price !== null ? (
                          <p className="text-2xl font-bold text-gray-900 mt-1">
                            {plan.price === 0 ? 'Free' : `$${plan.price}`}
                            {plan.price_period && plan.price > 0 && (
                              <span className="text-sm font-normal text-gray-500">
                                /{plan.price_period}
                              </span>
                            )}
                          </p>
                        ) : (
                          <p className="text-lg font-semibold text-gray-600 mt-1">Custom</p>
                        )}
                        {plan.features && plan.features.length > 0 && (
                          <ul className="mt-3 space-y-1.5">
                            {plan.features.map((f, j) => (
                              <li key={j} className="flex items-start gap-2 text-xs text-gray-600">
                                <Check className="w-3.5 h-3.5 text-green-500 flex-shrink-0 mt-0.5" />
                                {f}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 text-sm">
                  Pricing details not available. Visit{' '}
                  <a
                    href={tool.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-700 hover:underline"
                  >
                    {tool.name}&apos;s website
                  </a>{' '}
                  for current pricing.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Reviews */}
        {activeTab === 'reviews' && (
          <div className="space-y-6">
            {/* Rating summary */}
            {avgRating > 0 && (
              <div className="flex flex-col sm:flex-row gap-6 p-4 bg-gray-50 rounded-xl">
                <div className="text-center sm:border-r border-gray-200 sm:pr-6">
                  <p className="text-5xl font-bold text-gray-900">{avgRating.toFixed(1)}</p>
                  <StarRating rating={avgRating} size="md" className="justify-center mt-1" />
                  <p className="text-xs text-gray-500 mt-1">{totalReviews} reviews</p>
                </div>
                <div className="flex-1 space-y-1.5">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = ratingDistribution[star] || 0;
                    const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                    return (
                      <div key={star} className="flex items-center gap-2">
                        <span className="text-xs text-gray-600 w-4">{star}</span>
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 flex-shrink-0" />
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-400 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-500 w-6 text-right">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Write review form */}
            {user ? (
              <div className="border border-gray-200 rounded-xl p-4">
                <h3 className="font-semibold text-gray-900 mb-4 text-sm">Write a Review</h3>
                {reviewSuccess ? (
                  <div className="text-center py-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Check className="w-6 h-6 text-green-600" />
                    </div>
                    <p className="font-medium text-gray-900">Review submitted!</p>
                    <p className="text-sm text-gray-500">Thank you for your feedback.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Your Rating
                      </label>
                      <StarRating
                        rating={reviewForm.rating}
                        size="lg"
                        interactive
                        onRate={(r) => setReviewForm((prev) => ({ ...prev, rating: r }))}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Review Title
                      </label>
                      <input
                        type="text"
                        value={reviewForm.title}
                        onChange={(e) => setReviewForm((prev) => ({ ...prev, title: e.target.value }))}
                        placeholder="Summarize your experience"
                        className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-700"
                        maxLength={100}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        Your Review
                      </label>
                      <textarea
                        value={reviewForm.body}
                        onChange={(e) => setReviewForm((prev) => ({ ...prev, body: e.target.value }))}
                        placeholder="Share your experience with this tool..."
                        rows={4}
                        className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-700 resize-none"
                      />
                      <p className="text-xs text-gray-400 mt-1 text-right">
                        {reviewForm.body.length} chars (min 20)
                      </p>
                    </div>
                    {reviewError && (
                      <div className="flex items-center gap-2 text-red-600 text-sm">
                        <AlertCircle className="w-4 h-4" />
                        {reviewError}
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="bg-primary-700 hover:bg-primary-800 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {submitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="border border-dashed border-gray-200 rounded-xl p-6 text-center">
                <p className="text-sm text-gray-600 mb-3">Sign in to write a review</p>
                <a
                  href="/auth/login"
                  className="text-sm font-medium text-primary-700 hover:underline"
                >
                  Login or create an account
                </a>
              </div>
            )}

            {/* Reviews list */}
            <div className="space-y-4">
              {reviews.length === 0 && (
                <p className="text-center text-sm text-gray-500 py-4">
                  No reviews yet. Be the first to review {tool.name}!
                </p>
              )}
              {reviews.map((review) => (
                <div key={review.id} className="border-b border-gray-100 pb-4 last:border-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-gray-500" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-900">
                            {review.display_name}
                          </span>
                          {review.is_verified && (
                            <span className="text-xs text-blue-600 flex items-center gap-1">
                              <Check className="w-3 h-3" /> Verified
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400">
                          {new Date(review.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                    <StarRating rating={review.rating} size="sm" />
                  </div>
                  {review.title && (
                    <h4 className="text-sm font-semibold text-gray-900 mt-2">{review.title}</h4>
                  )}
                  <p className="text-sm text-gray-600 mt-1 leading-relaxed">{review.body}</p>
                  <button
                    onClick={async () => {
                      try {
                        const res = await markReviewHelpful(tool.slug, review.id);
                        setReviews((prev) =>
                          prev.map((r) =>
                            r.id === review.id ? { ...r, helpful_count: res.helpful_count } : r
                          )
                        );
                      } catch {
                        // ignore
                      }
                    }}
                    className="flex items-center gap-1.5 mt-2 text-xs text-gray-400 hover:text-primary-700 transition-colors group"
                  >
                    <ThumbsUp className="w-3.5 h-3.5 group-hover:fill-primary-100" />
                    {review.helpful_count > 0 ? (
                      <span>{review.helpful_count} found this helpful</span>
                    ) : (
                      <span>Helpful?</span>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Alternatives */}
        {activeTab === 'alternatives' && (
          <div>
            {alternatives.length > 0 ? (
              <>
                <p className="text-sm text-gray-600 mb-4">
                  Similar tools to {tool.name} you might want to consider:
                </p>
                <ToolGrid tools={alternatives} />
              </>
            ) : (
              <p className="text-gray-500 text-sm text-center py-8">
                No alternatives found for {tool.name}.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
