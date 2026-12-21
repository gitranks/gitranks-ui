import type { Route } from 'next';

import { MAINTAINERS_PATH } from '@/lib/workspace/paths';
import { type PrRef, parsePrLink } from '@/lib/workspace/pull-request/pr-feedback';

/** Every pull request timeline lives under it. */
export const PR_TIMELINE_ROOT = '/contribute/pr';

const ATTEMPT_ID = /^[a-f\d]{24}$/;

/**
 * A pull request timeline's address, as the router reads it: the short one the footer links (`/contribute/pr/<attempt
 * id>`, which only redirects), the page (`/contribute/pr/<owner>/<repo>/<number>`), its Markdown twin (the page's
 * address and `/timeline.md`) or its picture, the fix's card (the page's address and `/card.png`). Null for any other
 * path, and for parts no GitHub name or number can be.
 */
export type PrTimelineRoute =
  | { kind: 'short'; attemptId: string }
  | { kind: 'page'; pr: PrRef }
  | { kind: 'twin'; pr: PrRef }
  | { kind: 'card'; pr: PrRef };

/** What follows the page's address in its twin's and its picture's: `/timeline.md`, `/card.png`. */
const SUFFIXES = { twin: '/timeline.md', card: '/card.png' } as const;

export function prTimelineRouteOf(pathname: string): PrTimelineRoute | null {
  let path: string;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const match = /^\/+contribute\/+pr\/+([^/]+)(?:\/+([^/]+)\/+([^/]+)(?:\/+(timeline\.md|card\.png))?)?\/?$/i.exec(
    path,
  );
  if (!match) return null;
  const [, first, repo, number, file] = match;
  if (repo === undefined) return ATTEMPT_ID.test(first) ? { kind: 'short', attemptId: first } : null;
  if (file && pathname.endsWith('/')) return null;
  const pr = parsePrLink(`${first}/${repo}#${number}`);
  if (!pr || String(pr.number) !== number) return null;
  if (!file) return { kind: 'page', pr };
  return { kind: file.toLowerCase() === 'card.png' ? 'card' : 'twin', pr };
}

/** The address of a timeline's page, twin or picture under the page's address `page`. */
export const prTimelineRoutePathOf = (route: Exclude<PrTimelineRoute, { kind: 'short' }>, page: string) =>
  route.kind === 'page' ? page : `${page}${SUFFIXES[route.kind]}`;

/** Whether the path is a pull request timeline's, in any of its four forms. */
export const isPrTimelinePath = (pathname: string): boolean => prTimelineRouteOf(pathname) !== null;

/** The page's canonical address. */
export const prTimelinePath = ({ nameWithOwner, number }: PrRef): Route =>
  `${PR_TIMELINE_ROOT}/${nameWithOwner}/${number}` as Route;

/** The page's Markdown twin. */
export const prTimelineMarkdownPath = (pr: PrRef): Route => `${prTimelinePath(pr)}/timeline.md` as Route;

/** The picture a posted link to the page shows, the fix's card. */
export const prTimelineCardPath = (pr: PrRef) => `${prTimelinePath(pr)}/card.png`;

/** Where the short address goes when it has no page to show: the maintainers page, about that PR. */
export const prTimelineFallbackPath = (attemptId: string): Route =>
  `${MAINTAINERS_PATH}?${new URLSearchParams({ from: attemptId })}` as Route;

/** One PR's cache tag by its owner attempt's id (the API's answer to the contributor's switch names it). */
export const prTimelineAttemptTagOf = (attemptId: string) => `pr-timeline-attempt:${attemptId}`;

/** One PR's cache tag: the contributor's Hide expires it at once. */
export const prTimelineTagOf = ({ nameWithOwner, number }: PrRef) =>
  `pr-timeline:${nameWithOwner.toLowerCase()}#${number}`;
