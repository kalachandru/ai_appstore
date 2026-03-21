export const dynamic = 'force-dynamic';

import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  ExternalLink,
  CheckCircle,
  Star,
  Globe,
  Calendar,
  Building2,
  Cpu,
} from 'lucide-react';
import Link from 'next/link';
import { getToolBySlug, getToolReviews, getToolAlternatives } from '@/lib/api';
import type { Tool } from '@/lib/types';
import Badge from '@/components/ui/Badge';
import ToolActionButtons from './ToolActionButtons';
import CompareCTA from './CompareCTA';
import ToolTabs from './ToolTabs';
import ScreenshotGallery from '@/components/tools/ScreenshotGallery';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const tool = await getToolBySlug(params.slug);
    return {
      title: `${tool.name} - AI Tool Review & Pricing`,
      description: tool.tagline || tool.description?.slice(0, 160),
      openGraph: {
        title: tool.name,
        description: tool.tagline || tool.description?.slice(0, 160),
        images: tool.logo_url ? [{ url: tool.logo_url }] : [],
      },
    };
  } catch {
    return { title: 'Tool Not Found' };
  }
}

const pricingConfig: Record<string, { label: string; variant: 'success' | 'info' | 'default' | 'purple' }> = {
  free: { label: 'Free', variant: 'success' },
  freemium: { label: 'Freemium', variant: 'info' },
  paid: { label: 'Paid', variant: 'default' },
  enterprise: { label: 'Enterprise', variant: 'purple' },
  contact: { label: 'Contact Sales', variant: 'default' },
};

export default async function ToolProfilePage({ params }: Props) {
  let tool: Tool;
  try {
    tool = await getToolBySlug(params.slug);
  } catch {
    notFound();
  }

  const [reviewsData, alternativesData] = await Promise.allSettled([
    getToolReviews(params.slug, { limit: 10 }),
    getToolAlternatives(params.slug),
  ]);

  const reviewsResult =
    reviewsData.status === 'fulfilled' ? reviewsData.value : null;
  const alternatives =
    alternativesData.status === 'fulfilled' ? alternativesData.value.tools : [];

  const pricing = pricingConfig[tool.pricing_model] || {
    label: tool.pricing_model,
    variant: 'default' as const,
  };

  const ratingDistribution = reviewsResult?.rating_distribution || {};
  const totalReviewsFromData = reviewsResult?.total || tool.total_reviews;
  const avgRating = parseFloat(String(reviewsResult?.avg_rating || tool.avg_rating || 0));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-gray-700 transition-colors">Home</Link>
            <span>/</span>
            {tool.category_name && (
              <>
                <Link
                  href={`/categories/${tool.category_slug || tool.category_id}`}
                  className="hover:text-gray-700 transition-colors"
                >
                  {tool.category_name}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-gray-900 font-medium truncate">{tool.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tool Header */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-5">
            {/* Logo */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-primary-700 to-secondary-600 flex items-center justify-center flex-shrink-0">
              {tool.logo_url ? (
                <img
                  src={tool.logo_url}
                  alt={`${tool.name} logo`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="text-white font-bold text-3xl">
                  {tool.name.charAt(0)}
                </span>
              )}
            </div>

            {/* Tool info */}
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                      {tool.name}
                    </h1>
                    {tool.is_verified && (
                      <div className="verified-badge">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Verified
                      </div>
                    )}
                  </div>
                  <p className="text-gray-600 mt-1.5 text-base">{tool.tagline}</p>

                  {/* Meta info */}
                  <div className="flex flex-wrap items-center gap-4 mt-3">
                    <Badge variant={pricing.variant}>{pricing.label}</Badge>

                    {avgRating > 0 && (
                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-4 h-4 ${
                                s <= Math.round(avgRating)
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-gray-200 fill-gray-200'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm font-semibold text-gray-800">
                          {avgRating.toFixed(1)}
                        </span>
                        <span className="text-sm text-gray-500">
                          ({totalReviewsFromData} reviews)
                        </span>
                      </div>
                    )}

                    {tool.category_name && (
                      <Link
                        href={`/categories/${tool.category_slug || tool.category_id}`}
                        className="text-sm text-primary-700 hover:underline"
                      >
                        {tool.category_name}
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              {/* Action buttons - client component */}
              <ToolActionButtons tool={tool} />
            </div>
          </div>
        </div>

        {/* Main content with tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: tabs content */}
          <div className="lg:col-span-2">
            {tool.screenshot_urls && tool.screenshot_urls.length > 0 && (
              <ScreenshotGallery screenshots={tool.screenshot_urls} toolName={tool.name} />
            )}
            <ToolTabs
              tool={tool}
              reviews={reviewsResult?.reviews || []}
              alternatives={alternatives}
              ratingDistribution={ratingDistribution}
              avgRating={avgRating}
              totalReviews={totalReviewsFromData}
            />
          </div>

          {/* Right: sidebar */}
          <div className="space-y-4">
            {/* Quick info */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wider">
                Tool Info
              </h3>
              <div className="space-y-3">
                {tool.company_name && (
                  <div className="flex items-center gap-3">
                    <Building2 className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500">Company</p>
                      <p className="text-sm font-medium text-gray-900">{tool.company_name}</p>
                    </div>
                  </div>
                )}
                {tool.founded_year && (
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500">Founded</p>
                      <p className="text-sm font-medium text-gray-900">{tool.founded_year}</p>
                    </div>
                  </div>
                )}
                {tool.website_url && (
                  <div className="flex items-center gap-3">
                    <Globe className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500">Website</p>
                      <a
                        href={tool.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-primary-700 hover:underline flex items-center gap-1"
                      >
                        {(() => { try { return new URL(tool.website_url).hostname; } catch { return tool.website_url; } })()}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                )}
                {tool.api_available !== undefined && (
                  <div className="flex items-center gap-3">
                    <Cpu className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-500">API Access</p>
                      <p className="text-sm font-medium text-gray-900">
                        {tool.api_available ? 'Available' : 'Not available'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Platforms */}
            {tool.platforms && tool.platforms.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wider">
                  Platforms
                </h3>
                <div className="flex flex-wrap gap-2">
                  {tool.platforms.map((p) => (
                    <span
                      key={p}
                      className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full font-medium"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {tool.tags && tool.tags.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wider">
                  Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {tool.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/search?q=${encodeURIComponent(tag)}`}
                      className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-2.5 py-1 rounded-full font-medium transition-colors"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Compare CTA */}
            <CompareCTA tool={tool} />
          </div>
        </div>
      </div>
    </div>
  );
}
