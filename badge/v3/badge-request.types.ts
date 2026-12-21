import type { EntityFacts, PackageNotRead } from './facts';
import type { RegistryId } from '@/lib/packages/registries';

/**
 * The entity a badge URL names, as the request spells it. A package's `canonical` says whether the path spelled its
 * name as its badges do (`@scope`, not `%40scope`; PyPI's `zope-interface`, not `Zope.Interface`). `folded` says the
 * path spelled the name otherwise than the site's addresses do, on a registry that takes such spellings as one name:
 * `name` is then the addresses' spelling.
 */
export type BadgeEntityRef =
  | { kind: 'user' | 'org'; login: string }
  | { kind: 'repo'; owner: string; name: string }
  | { kind: 'package'; registry: RegistryId; name: string; canonical: boolean; folded?: boolean };

export type BadgeLoaders = {
  user: (login: string) => Promise<EntityFacts | null>;
  org: (login: string) => Promise<EntityFacts | null>;
  repo: (owner: string, name: string) => Promise<EntityFacts | null>;
  /**
   * A package by its registry and exact name; "not read yet" for one held and not read, which has no badges until its
   * first read. Left out, a package is never found.
   */
  package?: (registry: RegistryId, name: string) => Promise<EntityFacts | PackageNotRead | null>;
  /**
   * Told the repository's GitHub id once a Contribute badge is drawn. It must not delay or throw: the caller schedules
   * the work after the response. Left out, nothing is reported.
   */
  onContributeSeen?: (repoId: string) => void;
  /**
   * Told the stored name once an image of a developer or a repository is drawn: never for an organization, the
   * Contribute badge (it shows none of the repository's numbers), a redirect or an error answer. It must not delay or
   * throw: the caller schedules the work after the response. Left out, nothing is reported.
   */
  onImageServed?: (kind: 'user' | 'repo' | 'package', name: string) => void;
};
