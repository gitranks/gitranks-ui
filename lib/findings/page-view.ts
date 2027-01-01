import type { FindingsPageFieldsFragment, FindingsPictureFieldsFragment } from './graphql/findings.generated';
import { SITE_URL } from '@/lib/seo/site';

/*
 * A stored page as its template draws it. The page's texts are printed as they were stored, in their order, and none
 * is added: a picture or a link whose address is not one of ours is left out, its text kept.
 */

type Page = FindingsPageFieldsFragment;
type Role = Page['blocks'][number]['role'];

export type FindingsPicture = { src: string; width: number; height: number; alt: string };
/** `href`: a path of this site, or an address of our other one. */
export type FindingsLink = { text: string; href: string | null };

/** One finding of a month's report. */
type ReportItem = { of: string; title: string; leads: string[]; chart: FindingsPicture | null; links: FindingsLink[] };

export type FindingsView = {
  title: string;
  description: string;
  leads: string[];
  facts: string[];
  members: string[];
  chart: FindingsPicture | null;
  /** How it was counted: the method, the sample, the day of the data. */
  counted: string[];
  links: FindingsLink[];
  file: FindingsLink | null;
  /** A month's report has these, and of the rest its title and description alone. */
  items: ReportItem[];
};

const PICTURE = /^\/pictures\/[0-9a-f]{64}\.(?:png|jpg)$/;
const PICTURE_HOSTS = ['https://gitranks.com', SITE_URL];

/** A stored picture at this site's own address. */
export function findingsPictureOf(
  picture: Omit<FindingsPictureFieldsFragment, '__typename'> | null | undefined,
): FindingsPicture | null {
  if (!picture) return null;
  const { url, width, height, alt } = picture;
  const host = PICTURE_HOSTS.find((origin) => origin && url.startsWith(`${origin}/`)) ?? '';
  const src = url.slice(host.length);
  return PICTURE.test(src) ? { src, width, height, alt } : null;
}

const OTHER_SITE = /^https:\/\/(?:www\.)?roleford\.com(?:\/|$)/;
const OWN_PATH = /^\/(?![/\\])/;

const linkOf = ({ text, href }: Page['blocks'][number]): FindingsLink => ({
  text,
  href: href && (OWN_PATH.test(href) || OTHER_SITE.test(href)) ? href : null,
});

export function findingsViewOf(page: Page): FindingsView {
  /** The page's own blocks of some roles; in a report, those of one finding. */
  const blocksOf = (roles: readonly Role[], of?: string) =>
    page.blocks.filter((block) => roles.includes(block.role) && (block.of ?? undefined) === of);
  const textsOf = (roles: readonly Role[], of?: string) => blocksOf(roles, of).map(({ text }) => text);
  const findings = [...new Set(page.blocks.flatMap(({ of }) => (of ? [of] : [])))];
  return {
    title: textsOf(['title'])[0] ?? '',
    description: textsOf(['description'])[0] ?? '',
    leads: textsOf(['lead']),
    facts: textsOf(['fact']),
    members: textsOf(['member']),
    chart: findingsPictureOf(page.chart),
    counted: textsOf(['method', 'sample', 'date']),
    links: blocksOf(['entity']).map(linkOf),
    file: blocksOf(['file']).map(linkOf)[0] ?? null,
    items: findings.map((of) => ({
      of,
      title: textsOf(['title'], of)[0] ?? '',
      leads: textsOf(['lead'], of),
      chart: findingsPictureOf(page.charts.find((chart) => chart.of === of)),
      links: blocksOf(['entity'], of).map(linkOf),
    })),
  };
}
