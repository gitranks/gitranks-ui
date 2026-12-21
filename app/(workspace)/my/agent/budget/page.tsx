import type { Metadata } from 'next';
import { Suspense } from 'react';

import { FormSettingsView } from '@/app/(workspace)/my/agent/components/agent-pages';
import { ContributePageSkeleton } from '@/components/workspace/ui/page-skeleton';

export const metadata: Metadata = { title: 'Budget and pacing' };

export default function AgentBudgetPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-8 pb-16">
      <Suspense fallback={<ContributePageSkeleton />}>
        <FormSettingsView page="budget" />
      </Suspense>
    </main>
  );
}
