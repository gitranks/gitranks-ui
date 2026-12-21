/** A repository's star check: GitHub's count and the stars from suspected fake accounts (`Repo.starsCheck`). */
export type StarsCheck = { notCounted?: number | null; githubStars?: number | null };

/** The stars of a developer's or an organization's repositories that don't count. */
export type StarsNotCountedTotal = { stars: number; repositories: number };

/**
 * Whether some of a repository's stars don't count: stars from suspected fake accounts, and a GitHub count to show.
 * The repository page's chip row, `StarsNotCountedTag` and `StarCount`'s strike all ask this, so they agree. Plain
 * code, not in the `'use client'` star count: the repository page's server layout calls it too.
 */
export const hasStarsNotCounted = (
  check: StarsCheck | null | undefined,
): check is { notCounted: number; githubStars: number } =>
  !!check && (check.notCounted ?? 0) > 0 && (check.githubStars ?? 0) > 0;

/** A count with every digit: `1,101,747`. */
export const FULL = new Intl.NumberFormat('en-US');

const stars = (count: number) => `${FULL.format(count)} ${count === 1 ? 'star' : 'stars'}`;
const isNot = (count: number) => (count === 1 ? 'isn’t' : 'aren’t');

/** A repository's hover: "206 stars from suspected fake accounts aren't counted. GitHub shows 219." */
export const repoStarsNotCountedText = (notCounted: number, githubStars: number) =>
  `${stars(notCounted)} from suspected fake accounts ${isNot(notCounted)} counted. GitHub shows ${FULL.format(githubStars)}.`;

/**
 * A developer's or an organization's hover: "6,500 stars from suspected fake accounts on 1 repository aren't
 * counted." GitHub shows no total, so it names none.
 */
export const totalStarsNotCountedText = ({ stars: count, repositories }: StarsNotCountedTotal) =>
  `${stars(count)} from suspected fake accounts on ${FULL.format(repositories)} ${repositories === 1 ? 'repository' : 'repositories'} ${isNot(count)} counted.`;
