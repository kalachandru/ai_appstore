import React, { Suspense } from 'react';
import ComparePageClient from './ComparePageClient';
import { ToolGridSkeleton } from '@/components/ui/LoadingSkeleton';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Compare AI Tools — AI Decision Platform',
  description: 'Side-by-side comparison of AI tools',
};

export default function ComparePage() {
  return (
    <Suspense fallback={<ToolGridSkeleton count={3} />}>
      <ComparePageClient />
    </Suspense>
  );
}
