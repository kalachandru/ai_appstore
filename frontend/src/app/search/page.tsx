import React, { Suspense } from 'react';
import SearchPageClient from './SearchPageClient';
import { ToolGridSkeleton } from '@/components/ui/LoadingSkeleton';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Search AI Tools — AI Decision Platform',
  description: 'Search and discover AI tools for your workflow',
};

export default function SearchPage() {
  return (
    <Suspense fallback={<ToolGridSkeleton count={6} />}>
      <SearchPageClient />
    </Suspense>
  );
}
