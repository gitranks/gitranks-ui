import {
  dependentsRanking,
  dependentsStarsRanking,
  downloadsRanking,
  goDependentsStarsRanking,
  packageRankingFacts,
  packageRankingFactsNoDownloads,
} from '@/app/(rankings)/packages/__fixtures__/package-rankings';
import type { LandingPackages, LandingRegistry } from '@/lib/home/landing-packages';

/** npm's boards: the ranking fixtures' first five rows of each ranking, downloads by November 2026. */
export const landingNpm: LandingRegistry = {
  registry: 'npm',
  boards: [
    { order: 'downloads', rows: downloadsRanking.slice(0, 5) },
    { order: 'dependents-stars', rows: dependentsStarsRanking.slice(0, 5) },
    { order: 'dependents', rows: dependentsRanking.slice(0, 5) },
  ],
  ranked: packageRankingFacts.ranked,
  dates: packageRankingFacts,
};

/** Go's boards: no downloads, so its rankings start at dependents' stars. */
export const landingGo: LandingRegistry = {
  registry: 'go',
  boards: [{ order: 'dependents-stars', rows: goDependentsStarsRanking.slice(0, 5) }],
  ranked: packageRankingFactsNoDownloads.ranked,
  dates: packageRankingFactsNoDownloads,
};

/** The home page's package block: npm and Go, read on the catalogue's day. */
export const landingPackages: LandingPackages = {
  registries: [landingNpm, landingGo],
  readAt: '2026-10-28T12:00:00.000Z',
};
