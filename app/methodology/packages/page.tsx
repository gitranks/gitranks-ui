import type { Metadata } from 'next';

import { MethodologySection as Section } from '../components/methodology-section';
import { DEPENDENT_MIN_STARS, PACKAGE_RANKING_ORDER_LIST, PACKAGE_RANKINGS } from '@/app/packages/package-rankings';
import { Header } from '@/components/header/header';
import { Link } from '@/components/link/link';
import { Page } from '@/components/page/page';
import { Pill } from '@/components/pill/pill';
import {
  DOWNLOADS_PENDING,
  downloadsUnitOf,
  isDownloadsPending,
  REGISTRIES,
  REGISTRY_IDS,
  type RegistryId,
  registryLabelList,
} from '@/lib/packages/registries';
import { pageMetadata } from '@/lib/seo/page-metadata';
import { packageRankingPath } from '@/utils/package-paths';

export const metadata: Metadata = pageMetadata({
  title: 'How package rankings work',
  description: `How GitRanks ranks packages from ${registryLabelList()}: by downloads, by the stars of the GitHub repositories with ${DEPENDENT_MIN_STARS}+ stars that use them directly, and by how many do. What counts as a dependent, and how often the numbers are read.`,
  path: '/methodology/packages',
});

/** "a", "a and b", "a, b and c". */
function listOf(items: readonly string[]): string {
  return items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : (items[0] ?? '');
}

/** The listed registries that publish no download counts. A registry whose first count is not read yet is not one. */
const UNCOUNTED_IDS = REGISTRY_IDS.filter((id) => !isDownloadsPending(id) && !downloadsUnitOf(id));
const UNCOUNTED = listOf(UNCOUNTED_IDS.map((id) => REGISTRIES[id].label));
/** One registry or several: "Go publishes … it has", "Go and Maven Central publish … they have". */
const UNCOUNTED_ONE = UNCOUNTED_IDS.length === 1;

/** "pub.dev's", "RubyGems'": a label's possessive. */
const possessiveOf = (label: string) => (label.endsWith('s') ? `${label}'` : `${label}'s`);

/**
 * "pub.dev's first month of downloads comes in early December 2026; until then it has no downloads ranking.": one
 * sentence for each listed registry that counts downloads but whose first count is not read yet.
 */
const pendingOf = (id: RegistryId) =>
  isDownloadsPending(id)
    ? `${possessiveOf(REGISTRIES[id].label)} first month of downloads comes in ${DOWNLOADS_PENDING[id]}; until then it has no downloads ranking.`
    : '';
const PENDING = REGISTRY_IDS.filter(isDownloadsPending).map((id) => ` ${pendingOf(id)}`);

/** What each ranking ranks by, and what its change column compares. */
const RANKINGS: Record<(typeof PACKAGE_RANKING_ORDER_LIST)[number], { ranksBy: string; change: string }> = {
  downloads: {
    ranksBy: [
      'Downloads in the last whole calendar month, the same on every registry that publishes counts; the ranking names its month.',
      UNCOUNTED
        ? ` ${UNCOUNTED} ${UNCOUNTED_ONE ? 'publishes' : 'publish'} no download counts, so ${UNCOUNTED_ONE ? 'it has' : 'they have'} no downloads ranking.`
        : '',
      ...PENDING,
    ].join(''),
    change: 'Against the month before',
  },
  'dependents-stars': {
    ranksBy: `The stars of every repository with ${DEPENDENT_MIN_STARS}+ stars that uses the package directly, added up`,
    change: 'Against the monthly read before',
  },
  dependents: {
    ranksBy: `How many repositories with ${DEPENDENT_MIN_STARS}+ stars use the package directly`,
    change: 'The repositories that started using it since the monthly read before',
  },
};

/**
 * A ranking's change column, by its label and what it compares: "This month: against the monthly read before". The
 * downloads ranking's label names the month before: "vs October" on a ranking of November.
 */
function changeCellOf(order: (typeof PACKAGE_RANKING_ORDER_LIST)[number]): string {
  if (order !== 'downloads') return `${PACKAGE_RANKINGS[order].change}: ${RANKINGS[order].change.toLowerCase()}`;
  return `vs the month before by its name (vs October on a ranking of November): ${RANKINGS.downloads.change.toLowerCase()}`;
}

/** Each listed registry's dependency file, as a dependent lists a package: "package.json for npm". */
const MANIFESTS = listOf(REGISTRY_IDS.map((id) => `${REGISTRIES[id].manifest} for ${REGISTRIES[id].label}`));

/**
 * When a registry's numbers are updated: downloads by calendar month, each month read in the first days of the next and
 * shown from the 3rd; dependents once a month.
 */
const whenUpdatedOf = (registry: RegistryId) =>
  downloadsUnitOf(registry)
    ? "Each month's downloads are read in the first days of the next month, and the site shows them, ranks included, from the 3rd. Dependents are read once a month."
    : isDownloadsPending(registry)
      ? `${pendingOf(registry)} Dependents are read once a month.`
      : 'Dependents are read once a month; ranks are worked out again after each read.';

/** A registry's rankings, by the ranking it opens on. */
const rankingsLink = (registry: RegistryId) => (
  <Link href={packageRankingPath(downloadsUnitOf(registry) ? 'downloads' : 'dependents-stars', 1, registry)}>
    {REGISTRIES[registry].label} package rankings
  </Link>
);

/** Each registry's section: what is counted and where its numbers come from. */
const HOW_READ: Record<RegistryId, string> = {
  npm: "A package's facts and its downloads come from the npm registry. npm gives downloads by the day; GitRanks adds them up into whole calendar months.",
  pypi: "A project's facts come from PyPI's JSON API, and its source repository from the links the project gives there. Its downloads come from PyPI's public download statistics, counted one calendar month at a time, from the first month GitRanks read on: there are no older numbers. PyPI takes Zope.Interface, zope.interface and zope-interface as one name, so GitRanks does too: its addresses use the lower-case form with dashes.",
  go: "A module's facts come from the Go module proxy and pkg.go.dev. Go publishes no download counts, so Go modules are ranked by the repositories that depend on them alone. A module path is kept as written, capitals included.",
  crates:
    "A crate's facts and its downloads come from crates.io's public database dump. It gives downloads by the day; GitRanks adds them up into whole calendar months. crates.io's own page shows the recent days. crates.io takes Serde-JSON and serde_json as one name, so GitRanks does too: its addresses use the lower-case form with an underscore.",
  pub: "A package's facts come from pub.dev's API. Its downloads are pub.dev's 30-day count, read in the first days of each month and scaled to the calendar month.",
  packagist:
    "A package's facts come from packagist.org, with its downloads counted a month at a time, past months included. Composer reads names without case, so GitRanks' addresses use the lower-case form.",
  maven:
    "An artifact's facts come from deps.dev, which reads Maven Central. Maven Central publishes no download counts, so its artifacts are ranked by the repositories that depend on them alone. An artifact is named groupId:artifactId, and its address on GitRanks is groupId/artifactId.",
  nuget:
    "A package's facts come from NuGet's API. NuGet publishes a running count of all downloads, read in the first days of each month: a month's downloads are the difference between two reads, scaled to the calendar month. NuGet reads ids without case, so GitRanks' addresses use the lower-case form.",
  rubygems:
    "A gem's facts come from rubygems.org's API. RubyGems publishes a running count of all downloads, read in the first days of each month: a month's downloads are the difference between two reads, scaled to the calendar month. A gem's name is kept as written, capitals included.",
};

export default function PackageMethodologyPage() {
  return (
    <>
      <Header />
      <Page className="max-w-3xl gap-8 leading-relaxed">
        <div className="flex flex-col gap-3">
          <h1 className="flex items-center gap-2 text-2xl md:text-3xl font-semibold">
            How package rankings work{' '}
            <Pill tone="violet" size="small">
              Beta
            </Pill>
          </h1>
          <p>
            GitRanks ranks packages by who uses them on GitHub: how many popular repositories depend on a package, how
            many stars those repositories have between them, and, where the registry counts them, how often the package
            is downloaded. Package rankings are new: for now they cover {registryLabelList()}, and count direct
            dependents only. Each registry is ranked on its own.
          </p>
        </div>

        <Section title="What a dependent is">
          <p>
            A dependent is a public GitHub repository with {DEPENDENT_MIN_STARS}+ stars that lists the package in a
            dependency file of its own, as GitHub reports them: {MANIFESTS}. A repository counts once for a package,
            however many of its files list it.
          </p>
        </Section>

        <Section title="What does not count">
          <ul className="list-disc pl-6">
            <li>Repositories with fewer than {DEPENDENT_MIN_STARS} stars.</li>
            <li>
              Packages a repository only gets through another package: lockfiles are not read, so only direct
              dependencies count.
            </li>
            <li>Forks.</li>
            <li>Dependency files in example, docs or test folders.</li>
          </ul>
        </Section>

        <Section title="The three rankings">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr>
                  {['Ranking', 'Ranks by', 'Change column'].map((cell) => (
                    <th key={cell} className="border-b p-2 font-medium">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PACKAGE_RANKING_ORDER_LIST.map((order) => (
                  <tr key={order}>
                    <th scope="row" className="border-b p-2 align-top font-normal">
                      <Link href={packageRankingPath(order)}>{PACKAGE_RANKINGS[order].label}</Link>
                    </th>
                    <td className="border-b p-2 align-top">{RANKINGS[order].ranksBy}</td>
                    <td className="border-b p-2 align-top">{changeCellOf(order)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            A package is ranked once at least one repository with {DEPENDENT_MIN_STARS}+ stars uses it directly. Rank #1
            has the highest number.
          </p>
        </Section>

        <Section title="How often the numbers are read">
          <p>
            Dependents are read once a month. Downloads are counted by calendar month on every registry that publishes
            them: each month is read in the first days of the next, and the rankings take it on the 3rd. Every number
            carries its date: the dependents&apos; rankings say when the dependents were read and when the next read
            starts, a downloads ranking names its month and its next update, and each ranking says when its ranks were
            worked out.
          </p>
          <p>
            A package&apos;s own page can show newer numbers than its ranks: they move on the page as soon as they are
            read again, and in the rankings at the next time ranks are worked out.
          </p>
        </Section>

        <Section title="Registries">
          <p>What each registry&apos;s rankings count, where the numbers come from, and when they are updated.</p>
        </Section>
        {REGISTRY_IDS.map((registry) => (
          <section key={registry} id={registry} className="flex scroll-mt-20 flex-col gap-2">
            <h3 className="text-lg font-semibold">{REGISTRIES[registry].label}</h3>
            <p>
              <strong className="font-semibold">What we count.</strong>{' '}
              {downloadsUnitOf(registry)
                ? `Downloads in each calendar month, and the repositories with ${DEPENDENT_MIN_STARS}+ stars that depend on a package directly.`
                : `The repositories with ${DEPENDENT_MIN_STARS}+ stars that depend on a package directly, and their stars.`}
            </p>
            <p>
              <strong className="font-semibold">Where the counts come from.</strong> {HOW_READ[registry]}
            </p>
            <p>
              <strong className="font-semibold">When we update.</strong> {whenUpdatedOf(registry)} The rankings are at{' '}
              {rankingsLink(registry)}.
            </p>
          </section>
        ))}
      </Page>
    </>
  );
}
