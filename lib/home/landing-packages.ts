import type { PackageRankRows } from '@/graphql/helpers/fetch-package-rankings';
import type { PackageRankingDates, PackageRankingOrder } from '@/lib/packages/package-rankings';
import type { RegistryId } from '@/lib/packages/registries';

/** One ranking's first rows, as the home page shows them. */
export type PackageBoard = { order: PackageRankingOrder; rows: PackageRankRows };

/** One registry's boards on the home page: each of its rankings' top rows, how many it ranks, its numbers' dates. */
export type LandingRegistry = {
  registry: RegistryId;
  /** Its rankings in the menu's order; a registry without downloads has no downloads board. */
  boards: PackageBoard[];
  /** How many packages it ranks; null when it could not be read. */
  ranked: number | null;
  /** The dates of its numbers, as its ranking facts give them. */
  dates: PackageRankingDates | null;
};

/** What the home page's package block reads: every listed registry's boards, and when they were read. */
export type LandingPackages = {
  /** In the registry table's order; a registry with no board to show is left out. */
  registries: LandingRegistry[];
  /** When the block was read (ISO): a next update whose date has passed then is in progress. */
  readAt: string;
  /** The registry the card opens on; the first by default. */
  open?: RegistryId;
};

export const LANDING_PACKAGE_ROWS = 5;
