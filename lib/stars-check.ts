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
