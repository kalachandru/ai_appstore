import React, { Suspense } from 'react';
import DashboardClient from './DashboardClient';
import { ToolGridSkeleton } from '@/components/ui/LoadingSkeleton';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Dashboard — AI Decision Platform',
  description: 'Manage your bookmarks, reviews, and activity',
};

export default function DashboardPage() {
  return (
    <Suspense fallback={<ToolGridSkeleton count={3} />}>
      <DashboardClient />
    </Suspense>
  );
}
