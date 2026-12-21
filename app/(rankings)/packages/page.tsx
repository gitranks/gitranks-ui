import { redirect } from 'next/navigation';

import { packageRankingPath } from '@/lib/packages/package-paths';
import { packageRankingFirstOrder } from '@/lib/packages/package-rankings';
import { DEFAULT_REGISTRY } from '@/lib/packages/registries';

/** The default registry's rankings, on Downloads where it counts downloads, else on Dependents' stars. */
export default async function PackageRankingsPage() {
  redirect(packageRankingPath(packageRankingFirstOrder(DEFAULT_REGISTRY), 1, DEFAULT_REGISTRY));
}
