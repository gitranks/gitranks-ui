'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { isFindingsDraftPath } from '@/lib/findings/paths';

/**
 * What the site counts its visits with, on every page but a draft of a findings page: a draft's address is its only
 * lock, so no analytics and no tracker may read it.
 */
export function NotOnDrafts({ children }: { children: ReactNode }) {
  return isFindingsDraftPath(usePathname()) ? null : children;
}
