import type { Route } from 'next';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { type PageParams, pagePathOf, type Query, withQuery } from './page-read';

/**
 * Approve's old address: Approve is drawn on the pull request's page now, so the address leads there with its query
 * (`?resume=`, back from GitHub's permission screen, is sent from there).
 */
export async function ApprovePageScreen({
  params,
  searchParams,
}: {
  params: Promise<PageParams>;
  searchParams: Promise<Query>;
}): Promise<ReactNode> {
  const [query, route] = await Promise.all([searchParams, params]);
  return redirect(withQuery(pagePathOf(route) as Route, query));
}
