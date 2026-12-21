import { DEPENDENTS_MAX_OFFSET, DEPENDENTS_PAGE_SIZE } from './dependents.consts';
import { DEFAULT_REGISTRY, type PackageRef, REGISTRIES, spelledNameOf } from './registries';
import { registryOfRepoPackage, repoPackageKeyOf, repoPackageRefOf, spansRegistries } from './repo-package-registry';
import type {
  RepoPackageFieldsFragment,
  RepoUsedByFieldsFragment,
  RepoUsedByItemFieldsFragment,
} from '@/types/generated/operations';

/**
 * The query of one read: its offset, the package it is cut to (its name, and its registry unless it is the default
 * one), archived rows left out.
 */
export function usedByRouteQuery(offset: number, pkg: PackageRef | null, hideArchived: boolean): string {
  const query = new URLSearchParams();
  if (offset > 0) query.set('offset', String(offset));
  if (pkg !== null) {
    query.set('package', pkg.name);
    if (pkg.registry !== DEFAULT_REGISTRY) query.set('registry', pkg.registry);
  }
  if (hideArchived) query.set('archived', '0');
  const search = query.toString();
  return search ? `?${search}` : '';
}

export type ListedPackage = Pick<RepoPackageFieldsFragment, 'name' | 'displayName' | 'registry'>;

/**
 * What one press of Follow covers: the package the list is cut to (by its `<registry>/<name>`), else the tab's own
 * choice.
 */
export function followOf(
  nameWithOwner: string,
  packages: readonly ListedPackage[],
  total: number,
  filter: string | null,
): { packages: PackageRef[]; label: string } {
  const one = (pkg: ListedPackage) => ({ packages: [repoPackageRefOf(pkg)], label: spelledNameOf(pkg) });
  const cut = filter === null ? undefined : packages.find((pkg) => repoPackageKeyOf(pkg) === filter);
  if (cut) return one(cut);
  // Four or more: all of them at once; fewer: the most used.
  if (total >= 4) {
    return { packages: packages.map(repoPackageRefOf), label: `${nameWithOwner} packages` };
  }
  return one(packages[0]);
}

/** One package the filter lists: its value (`<registry>/<name>`), its name, and its registry when there are several. */
export type PackageFilterOption = { value: string; name: string; registryLabel?: string };

/**
 * The filter's options, one per package by its `<registry>/<name>`: its name, and its registry when the packages are
 * on more than one.
 */
export const filterOptionsOf = (packages: readonly ListedPackage[]): PackageFilterOption[] => {
  const named = spansRegistries(packages);
  return packages.map((pkg) => ({
    value: repoPackageKeyOf(pkg),
    name: spelledNameOf(pkg),
    ...(named ? { registryLabel: REGISTRIES[registryOfRepoPackage(pkg)].label } : {}),
  }));
};

/**
 * The rows with the packages each one uses as the registry writes them. The rows name packages by name alone, so a
 * name two of the repository's packages share is left as it is, and so is a package past the ones the tab lists.
 */
export function withSpelledUses<Row extends Pick<RepoUsedByItemFieldsFragment, 'uses'>>(
  rows: readonly Row[],
  packages: readonly ListedPackage[],
): Row[] {
  const spelled = new Map<string, string | null>();
  for (const pkg of packages) {
    spelled.set(pkg.name, spelled.has(pkg.name) ? null : spelledNameOf(pkg));
  }
  return rows.map((row) => ({ ...row, uses: row.uses.map((name) => spelled.get(name) ?? name) }));
}

export type Shown = RepoUsedByFieldsFragment & {
  pkg: string | null;
  hideArchived: boolean;
  /** Where the next read starts: one page size past the last read, whatever it held. */
  nextOffset: number;
  /** Whether a further read can hold rows. */
  more: boolean;
};

/**
 * The list after a read at `offset`. A page can hold fewer rows than its size (rows of removed accounts are left out
 * but still counted), so the next read starts a page size on, not at the rows shown; a short page is the last one, and
 * a row already shown is not added again.
 */
export function usedByShownAfter(
  before: Shown | null,
  page: RepoUsedByFieldsFragment,
  offset: number,
  pkg: string | null,
  hideArchived: boolean,
): Shown {
  const kept = offset > 0 && before ? before.items : [];
  const seen = new Set(kept.map(({ nameWithOwner }) => nameWithOwner));
  const nextOffset = offset + DEPENDENTS_PAGE_SIZE;
  return {
    ...page,
    items: [...kept, ...page.items.filter(({ nameWithOwner }) => !seen.has(nameWithOwner))],
    pkg,
    hideArchived,
    nextOffset,
    more: page.items.length >= DEPENDENTS_PAGE_SIZE && nextOffset < page.total && nextOffset <= DEPENDENTS_MAX_OFFSET,
  };
}
