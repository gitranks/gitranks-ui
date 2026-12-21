import { cacheLife, cacheTag } from 'next/cache';

import { BADGE_DEPENDENTS, PACKAGE_NOT_READ, type PackageFacts, type PackageNotRead } from './facts';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { packageCacheTag } from '@/lib/packages/package-paths';
import { REGISTRIES, type RegistryId, registryOfApi } from '@/lib/packages/registries';
import { BadgePackageDocument, type BadgePackageQuery } from '@/types/generated/operations';

/**
 * A package's badge facts; `null` for a name the registry does not have, and for one GitRanks has not read yet (it has
 * no badges until then, not even "new").
 */
export function toPackageFacts({ package: pkg }: BadgePackageQuery): PackageFacts | null {
  const registry = registryOfApi(pkg?.registry);
  if (pkg?.state !== 'READ' || !registry) return null;
  const downloads = pkg.downloads;
  return {
    kind: 'package',
    registry,
    name: pkg.name,
    repo: pkg.repo ? { nameWithOwner: pkg.repo.nameWithOwner, stars: pkg.repo.stars } : null,
    repositoryName: pkg.repo ? null : (pkg.repositoryName ?? null),
    dependentsCount: pkg.dependentsCount,
    dependentsStars: pkg.dependentsStars,
    dependents: (pkg.dependents?.items ?? []).map(({ nameWithOwner, ownerAvatarUrl, stars, archived }) => ({
      nameWithOwner,
      ownerAvatarUrl: ownerAvatarUrl || null,
      stars,
      archived,
    })),
    downloads: downloads
      ? {
          month: downloads.month
            ? { month: downloads.month.month, count: downloads.month.count, prev: downloads.month.prev ?? null }
            : null,
          nextAt: downloads.nextAt ? String(downloads.nextAt) : null,
          perStar: downloads.perStar ?? null,
          months: (downloads.months ?? []).map(({ start, downloads: count }) => ({ start, downloads: count })),
        }
      : null,
  };
}

/** The API's error code for package data it cannot read just now: never an answer that there is none. */
const PACKAGES_UNAVAILABLE_CODE = 'PACKAGES_UNAVAILABLE';

const UNAVAILABLE = 'unavailable';
type Unavailable = typeof UNAVAILABLE;

/** Whether a failed read is that error: the request helper throws the API's errors as their JSON. */
const isPackagesUnavailable = (error: unknown) =>
  error instanceof Error && error.message.includes(`"code":"${PACKAGES_UNAVAILABLE_CODE}"`);

/**
 * `next build` renders one package's page a registry, only so that the route has no fallback shell. It asks the API
 * nothing about packages: that render is never served (`lib/cache/page-cache-handler.cjs`).
 */
const isBuild = () => process.env.NEXT_PHASE === 'phase-production-build';

/**
 * A package's badge facts by its exact name, kept for an hour under the package's tag, which a refresh of it expires.
 * A name GitRanks has not read yet is kept for minutes, so its first read shows soon; so is "unavailable", the API's
 * answer while it cannot read package data.
 */
async function readBadgePackage(
  registry: RegistryId,
  name: string,
): Promise<PackageFacts | PackageNotRead | null | Unavailable> {
  'use cache';
  cacheTag(packageCacheTag(registry, name));
  if (isBuild()) {
    cacheLife('minutes');
    return UNAVAILABLE;
  }
  try {
    const data = await graphqlDirect(
      BadgePackageDocument,
      { registry: REGISTRIES[registry].api, name, limit: BADGE_DEPENDENTS },
      { source: 'badge' },
    );
    if (data?.package && data.package.state !== 'READ') {
      cacheLife('minutes');
      return PACKAGE_NOT_READ;
    }
    cacheLife('hours');
    return toPackageFacts(data ?? {});
  } catch (error) {
    if (!isPackagesUnavailable(error)) throw error;
    cacheLife('minutes');
    return UNAVAILABLE;
  }
}

/**
 * A package's badge data for its images and the builder: "not read yet" for a package held and not read, which has no
 * badges until its first read; throws while package data cannot be read (a 503).
 */
export async function loadBadgePackage(
  registry: RegistryId,
  name: string,
): Promise<PackageFacts | PackageNotRead | null> {
  const facts = await readBadgePackage(registry, name);
  if (facts === UNAVAILABLE) {
    throw new Error('Package data is not available right now');
  }
  return facts;
}

/** A package's Badges card data; `null`, and no card, while package data cannot be read. */
export async function loadBadgePackageCard(registry: RegistryId, name: string): Promise<PackageFacts | null> {
  const facts = await readBadgePackage(registry, name);
  return facts === UNAVAILABLE || facts === PACKAGE_NOT_READ ? null : facts;
}
