import { FORMAT_NAMES } from './builder-view';
import type { BadgeDefinition } from '@/badge/v3/catalogue.types';
import type { EntityKind } from '@/badge/v3/types';
import { anyPackageRefOf } from '@/lib/badge/builder-state';
import { packagePath } from '@/lib/packages/package-paths';
import { anyRegistryPackageText } from '@/lib/packages/registries';
import { getRepoPath } from '@/lib/repo/repo-paths';

/** The words for a search of one kind, or of any. */
export type Scope = EntityKind | 'any';

/** "npm package", or each registry the site lists: "npm or PyPI package". */
export const PACKAGE = anyRegistryPackageText();

const HEADINGS: Record<Scope, string> = {
  any: 'Who is the badge for?',
  user: 'Which developer is the badge for?',
  org: 'Which organization is the badge for?',
  repo: 'Which repository is the badge for?',
  package: `Which ${PACKAGE} is the badge for?`,
};

const YOUR: Record<EntityKind, string> = {
  user: 'your GitHub account',
  org: 'your organization',
  repo: 'your repository',
  package: `your ${PACKAGE}`,
};

/** The step's heading; with a badge picked before the entity (in the gallery), it names that badge. */
export function findHeading(kind: EntityKind | null, badge: BadgeDefinition | null): string {
  if (kind && badge) return `Find ${YOUR[kind]} for the “${badge.title}” ${FORMAT_NAMES[badge.format]}`;
  return HEADINGS[kind ?? 'any'];
}

/**
 * Nothing found: the page that fetches it from GitHub, an organization's when the search is for organizations; for a
 * package (`<registry>/<name>`), its page, where a refresh reads it.
 */
export function missingHref(name: string, kind: EntityKind | null): string {
  if (kind === 'package') {
    const pkg = anyPackageRefOf(name);
    return packagePath(pkg.name, pkg.registry);
  }
  if (name.includes('/')) return getRepoPath(name);
  return kind === 'org' ? `/org/${encodeURIComponent(name)}` : `/profile/${encodeURIComponent(name)}`;
}
