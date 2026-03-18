export const dynamic = 'force-dynamic';

import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { getCategoryBySlug, getCategoryTools } from '@/lib/api';
import CategoryToolsClient from './CategoryToolsClient';

interface Props {
  params: { slug: string };
  searchParams: { page?: string; sort?: string; pricing?: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const cat = await getCategoryBySlug(params.slug);
    return {
      title: `Best ${cat.name} AI Tools`,
      description: cat.description || `Discover the top ${cat.name} AI tools. Compare features, pricing, and reviews.`,
    };
  } catch {
    return { title: 'Category Not Found' };
  }
}

const categoryIcons: Record<string, string> = {
  'text-writing': '✍️',
  'image-generation': '🎨',
  'code-development': '💻',
  'video-audio': '🎬',
  'data-analytics': '📊',
  productivity: '⚡',
  'customer-support': '💬',
  marketing: '📣',
  design: '🖌️',
  research: '🔍',
  default: '🤖',
};

export default async function CategoryPage({ params, searchParams }: Props) {
  let category;
  try {
    category = await getCategoryBySlug(params.slug);
  } catch {
    notFound();
  }

  const page = parseInt(searchParams.page || '1', 10);
  const sort = searchParams.sort || 'ranking_score';
  const pricing = searchParams.pricing || '';
  const LIMIT = 12;

  let initialTools: { tools: import('@/lib/types').Tool[]; total: number } = { tools: [], total: 0 };
  try {
    initialTools = await getCategoryTools(params.slug, {
      page,
      limit: LIMIT,
      sort,
      pricing: pricing || undefined,
    });
  } catch {
    // empty
  }

  const icon = categoryIcons[params.slug] || categoryIcons.default;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link href="/" className="hover:text-gray-700">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <Link href="/categories" className="hover:text-gray-700">Categories</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-gray-900 font-medium">{category.name}</span>
          </nav>

          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-700 to-secondary-600 flex items-center justify-center text-3xl flex-shrink-0">
              {icon}
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{category.name}</h1>
              {category.description && (
                <p className="text-gray-600 mt-1.5 max-w-2xl">{category.description}</p>
              )}
              {category.tool_count !== undefined && (
                <p className="text-sm text-primary-700 font-medium mt-1">
                  {category.tool_count} tools available
                </p>
              )}
            </div>
          </div>

          {/* Sub-categories */}
          {category.children && category.children.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-5">
              {category.children.map((child) => (
                <Link
                  key={child.id}
                  href={`/categories/${child.slug}`}
                  className="text-sm bg-gray-100 hover:bg-primary-50 hover:text-primary-700 text-gray-700 px-3 py-1.5 rounded-full transition-colors"
                >
                  {child.name}
                  {child.tool_count !== undefined && (
                    <span className="ml-1 text-gray-400">({child.tool_count})</span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tools grid with client-side filters */}
      <CategoryToolsClient
        slug={params.slug}
        initialTools={initialTools.tools}
        initialTotal={initialTools.total}
        initialPage={page}
        initialSort={sort}
        initialPricing={pricing}
        limit={LIMIT}
      />
    </div>
  );
}
