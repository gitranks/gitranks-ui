'use client';

import { usePathname } from 'next/navigation';

import { Tab } from '@/components/shared/nav-tabs/tabs';
import { isSharedProfilePath } from '@/lib/profile-share/paths';

/**
 * The profile's Overview tab: current on the profile's own address and its country's. A link that chose its picture is
 * drawn at a path of its own and shown at the profile's, so the tab is current on both.
 */
export function OverviewTab({ login }: { login: string }) {
  const pathname = usePathname();
  const base = `/profile/${login}`;
  return (
    <Tab href={base} active={[base, `${base}/country`].includes(pathname) || isSharedProfilePath(pathname)}>
      Overview
    </Tab>
  );
}
