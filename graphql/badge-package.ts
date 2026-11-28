import { parse } from 'graphql';

import type { PackageRegistry } from '@/graphql/repo-packages';
import type { DownloadsMonth } from '@/lib/packages/registries';
import type DocumentNode from '@/types/typed-document-node';

/**
 * What a package's badges read, written out here rather than in a `.gql` file: the fields are newer than the generated
 * schema, and an API that does not answer them yet fails only this operation. The types are written as the generator
 * writes them, so moving this into a `.gql` file later changes no caller.
 */
const doc = <TData, TVariables extends Record<string, unknown>>(source: string) =>
  parse(source) as DocumentNode<TData, TVariables>;

/** How many of the most-starred dependents a badge reads: the chart draws eight. */
export const BADGE_DEPENDENTS = 8;

export type BadgePackageDependent = {
  nameWithOwner: string;
  ownerAvatarUrl?: string | null;
  stars: number;
  archived: boolean;
};

/** As a package page's downloads: by calendar month, with the month's count and when the next month arrives. */
export type BadgePackageDownloads = {
  month?: DownloadsMonth | null;
  nextAt?: string | null;
  perStar?: number | null;
  months?: { start: string; downloads: number }[] | null;
};

export type BadgePackage = {
  registry: PackageRegistry;
  name: string;
  state: 'READ' | 'NOT_READ';
  repo?: { nameWithOwner: string; stars: number } | null;
  repositoryName?: string | null;
  downloads?: BadgePackageDownloads | null;
  dependentsCount: number;
  dependentsStars: number;
  dependents?: { total: number; items: BadgePackageDependent[] } | null;
};

export type BadgePackageQuery = { package?: BadgePackage | null };
export type BadgePackageQueryVariables = { registry: PackageRegistry; name: string; limit: number };

/** A package's badge facts; `null` for a name the registry does not have. */
export const BadgePackageDocument = doc<BadgePackageQuery, BadgePackageQueryVariables>(`
  query BadgePackage($registry: PackageRegistry!, $name: String!, $limit: Int!) {
    package(registry: $registry, name: $name) {
      registry
      name
      state
      repo {
        nameWithOwner
        stars
      }
      repositoryName
      downloads {
        month {
          month
          count
          prev
        }
        nextAt
        perStar
        months {
          start
          downloads
        }
      }
      dependentsCount
      dependentsStars
      dependents(offset: 0, limit: $limit) {
        total
        items {
          nameWithOwner
          ownerAvatarUrl
          stars
          archived
        }
      }
    }
  }
`);
