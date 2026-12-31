import { isLinkTag, pathTagOf, TAG_PARAM } from './link-tag';

/** Where the page sends its report, and what answers with the first-touch cookie (`visit-route.ts`). */
export const VISIT_REPORT_PATH = '/api/insight/cta/log';
/** Where a tab adds its tag to the sign-up it led to (`sign-up-report.ts`). */
export const SIGN_UP_TOUCH_PATH = '/api/insight/sign-up';

/** How a visit began. Only the site it came from is named, never the address there, and the page without its query. */
export type VisitReport = {
  /** The post's tag. */
  t?: string;
  referrerHost?: string;
  /** `utm_source`. */
  source?: string;
  /** Opened by a badge's link. */
  badge?: true;
  path: string;
  /** `?own=`, as given: the route knows the value that marks a browser as ours. */
  own?: string;
  /** The browser says a program drives it. */
  webdriver?: true;
};

export type PageFacts = {
  /** The page's whole address. */
  href: string;
  referrer: string;
  /** The first page the tab loads. */
  firstPage: boolean;
  /** The tags this tab reported before. */
  reported: readonly string[];
  webdriver: boolean;
  /** The page's own path, where it gives one (`data-page-path`): what follows it is a tag. */
  pagePath?: string | null;
};

export type PageVisit = {
  /** Null when the page is not worth a report. */
  report: VisitReport | null;
  /** The address without our own marks; null when it had none. */
  cleanAddress: string | null;
};

const OWN_PARAM = 'own';
const BADGE_PARAM = 'b';
/** The pages a badge links to; on any other, `b` is not ours. */
const BADGE_PAGE = /^\/(?:profile|org|repo|package)\/[^/]/;
const MAX_SOURCE = 100;

const bare = (host: string) => host.replace(/^www\./, '');

/** The site a visit came from: its host, an Android app's package name; none for a page of ours or no address. */
function referrerHostOf(referrer: string, ownHost: string): string | undefined {
  const app = /^android-app:\/\/([\w.]+)/.exec(referrer);
  if (app) return app[1].toLowerCase();
  try {
    const { protocol, hostname } = new URL(referrer);
    return /^https?:$/.test(protocol) && bare(hostname) !== bare(ownHost) ? hostname : undefined;
  } catch {
    return undefined;
  }
}

/**
 * What a page that was just loaded reports, and the address to leave in the address bar. A tag this tab has not
 * reported always reports. Where the visit came from is read on the tab's first page alone.
 */
export function pageVisitOf({ href, referrer, firstPage, reported, webdriver, pagePath }: PageFacts): PageVisit {
  const url = new URL(href);
  const query = url.searchParams;
  const pathTag = pathTagOf(url.pathname, pagePath);
  const asked = query.get(TAG_PARAM);
  const tag = isLinkTag(asked) ? asked : pathTag;
  const own = query.get(OWN_PARAM)?.slice(0, MAX_SOURCE);
  const badged = BADGE_PAGE.test(url.pathname) && query.has(BADGE_PARAM);

  const report: VisitReport = { path: pathTag && pagePath ? pagePath : url.pathname };
  if (tag && !reported.includes(tag)) report.t = tag;
  if (firstPage) {
    const host = referrerHostOf(referrer, url.hostname);
    const source = query.get('utm_source')?.trim().slice(0, MAX_SOURCE);
    if (host) report.referrerHost = host;
    if (source) report.source = source;
    if (badged) report.badge = true;
  }
  if (own) report.own = own;
  const worthIt = Object.keys(report).length > 1;
  if (webdriver) report.webdriver = true;

  const marks = [TAG_PARAM, OWN_PARAM, ...(badged ? [BADGE_PARAM] : [])].filter((name) => query.has(name));
  if (!marks.length && !pathTag) return { report: worthIt ? report : null, cleanAddress: null };
  for (const name of marks) query.delete(name);
  return { report: worthIt ? report : null, cleanAddress: `${report.path}${url.search}${url.hash}` };
}
