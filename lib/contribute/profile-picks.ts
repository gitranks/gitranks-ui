import type { ProfilePickFieldsFragment, ProfilePicksStatsFieldsFragment } from './graphql/profile-picks.generated';
import { isProfileOwner } from '@/lib/profile/profile-owner';
import type { MaskedIssueFieldsFragment } from '@/lib/workspace/graphql/issue-page.generated';

/**
 * Contribute on the signed-in owner's own profile (owner-approved design 2026-11-12): before they connect, ready issues
 * picked for their repos and languages; once they are a contributor, the top of their own list. Nobody else's profile
 * shows it.
 */

/** `GET /api/me/contribute/profile-block?login=`: what the owner's own profile shows them. */
export type OwnProfileBlockAnswer =
  | { kind: 'contributor'; issues: ProfilePickFieldsFragment[] }
  | { kind: 'own'; issues: ProfilePickFieldsFragment[]; stats: ProfilePicksStatsFieldsFragment | null }
  | { kind: 'none' };

/** One issue as the owner's block shows it: where, what, the repository's language, and why it is a good one. */
export type OwnerIssue = {
  repo: string;
  number: number;
  url: string;
  title: string | null;
  /** The repository's language as GitHub names and colours it. */
  language: { name: string; color: string | null } | null;
  why: string | null;
  /** The issue with its details hidden: the row shows it masked, with "See the full issue". */
  masked?: MaskedIssueFieldsFragment | null;
};

const OWN_PROFILE_BLOCK_PATH = '/api/me/contribute/profile-block';

/** Where the box asks, for the owner of `profile`; null, nothing asked, for anyone else or nobody. */
export const ownProfileBlockUrl = (viewer: string | null | undefined, profile: string): string | null =>
  isProfileOwner(viewer, profile) ? `${OWN_PROFILE_BLOCK_PATH}?login=${encodeURIComponent(profile.trim())}` : null;

/**
 * A pick as the route hands it to the browser: a masked one keeps nothing that names its issue, whatever the API sent
 * (no project, number, link, title, labels or reasons).
 */
export function profilePickOf(pick: ProfilePickFieldsFragment): ProfilePickFieldsFragment {
  if (!pick.masked?.id) return pick;
  return { ...pick, repo: null, number: null, url: null, title: null, labels: null, why: null };
}

/** A pick as the owner's block shows it: a masked one as its masked row; for the owner's own picks, why it is theirs. */
export function ownIssueOf(pick: ProfilePickFieldsFragment): OwnerIssue {
  if (pick.masked?.id) {
    return {
      repo: '',
      number: 0,
      url: '',
      title: null,
      language: pick.repoLanguage ?? null,
      why: null,
      masked: pick.masked,
    };
  }
  return {
    repo: pick.repo ?? '',
    number: pick.number ?? 0,
    url: pick.url ?? '',
    title: pick.title ?? null,
    language: pick.repoLanguage ?? null,
    why: pick.fit === 'contributed' ? 'You contributed to this repository' : (pick.why?.[0] ?? null),
    masked: null,
  };
}

/** "TypeScript and Go": the repos' languages the owner's picks came from, in order, each once. */
export function ownMatchOf(picks: readonly ProfilePickFieldsFragment[]): string | undefined {
  const names = [...new Set(picks.flatMap((pick) => (pick.repoLanguage ? [pick.repoLanguage.name] : [])))];
  if (!names.length) return undefined;
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
}
