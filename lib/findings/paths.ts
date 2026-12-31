/*
 * The addresses of the findings' pages: one finding's at `/findings/<slug>`, a month's report at
 * `/findings/monthly/<yyyy-mm>`. Either may carry an ending, `-` and 4 characters, which says which post a visit came
 * by. Pure: the proxy, the pages and the browser read it.
 */

const FINDINGS_PATH = '/findings';
const MONTHLY_PATH = `${FINDINGS_PATH}/monthly`;
const DRAFT_PATH = `${FINDINGS_PATH}/draft`;

/** Words joined by `-`, then `-` and 8 characters: no slug looks like another one with an ending. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*-[a-z2-7]{8}$/;
const MONTH = /^\d{4}-(?:0[1-9]|1[0-2])$/;
const ENDING = /^[a-z0-9]{4}$/;
const DRAFT_KEY = /^[0-9a-f]{32}$/;
/** Longer than any address there is. */
const PART_MAX = 200;

/** `key`: the slug or the month, which names the page's cache tag too. `path`: the page's own address. */
export type FindingsAddress = { kind: 'finding' | 'report'; key: string; path: string; ending: string | null };

const kindPath = { finding: FINDINGS_PATH, report: MONTHLY_PATH } as const;
const kindKey = { finding: SLUG, report: MONTH } as const;

/** What the last part of an address names: a key as it is, and only one that is no key is cut at its last `-`. */
function addressIn(kind: FindingsAddress['kind'], part: string): FindingsAddress | null {
  if (part.length > PART_MAX) return null;
  const of = (key: string, ending: string | null) => ({ kind, key, path: `${kindPath[kind]}/${key}`, ending });
  if (kindKey[kind].test(part)) return of(part, null);
  const cut = part.lastIndexOf('-');
  const [key, ending] = [part.slice(0, cut), part.slice(cut + 1)];
  return cut > 0 && ENDING.test(ending) && kindKey[kind].test(key) ? of(key, ending) : null;
}

const partAfter = (path: string, pathname: string): string | null =>
  pathname.startsWith(`${path}/`) ? pathname.slice(path.length + 1) : null;

/** The page an address is of; null for an address that can be none, which is told without a read. */
export function findingsAddressOf(pathname: string): FindingsAddress | null {
  const month = partAfter(MONTHLY_PATH, pathname);
  if (month !== null) return addressIn('report', month);
  const slug = partAfter(FINDINGS_PATH, pathname);
  return slug === null ? null : addressIn('finding', slug);
}

/** The addresses of a page by its key, where the key has its shape: null for any other. */
export const findingAddressOf = (slug: string) => findingsAddressOf(`${FINDINGS_PATH}/${slug}`);
export const reportAddressOf = (month: string) => findingsAddressOf(`${MONTHLY_PATH}/${month}`);

/** The index of the pages, and its text copy; the pages' feed. */
export const FINDINGS_INDEX_PATH = FINDINGS_PATH;
export const FINDINGS_FEED_PATH = `${FINDINGS_PATH}/feed.xml`;
export const FINDINGS_SITEMAP_PATH = '/sitemaps/findings/sitemap.xml';
const TEXT = '.md';
/** The text copy of the index or of a page, by the address it is a copy of. */
export const findingsTextPath = (path: string): string => `${path}${TEXT}`;

/** Whether an address is the findings' to answer, in the one spelling they have. */
export const isFindingsPath = (pathname: string): boolean =>
  pathname === FINDINGS_PATH ||
  pathname === findingsTextPath(FINDINGS_PATH) ||
  pathname.startsWith(`${FINDINGS_PATH}/`);

/** Whether an address is a data file's, or would be. */
export const isFindingsFilePath = (pathname: string): boolean => pathname.startsWith(`${FINDINGS_PATH}/files/`);

/** Whether an address is a text copy's or the feed's, whose route says itself who may keep an answer. */
export const isFindingsTextPath = (pathname: string): boolean =>
  isFindingsPath(pathname) && (pathname === FINDINGS_FEED_PATH || pathname.endsWith(TEXT));

/** The page a text copy's address is of; null for any other address, a copy's with an ending among them. */
export function findingsTextAddressOf(pathname: string): FindingsAddress | null {
  const address = pathname.endsWith(TEXT) ? findingsAddressOf(pathname.slice(0, -TEXT.length)) : null;
  return address && !address.ending ? address : null;
}

/** The key of a draft's address, or null. */
export function findingsDraftKeyOf(pathname: string): string | null {
  const key = partAfter(DRAFT_PATH, pathname);
  return key !== null && DRAFT_KEY.test(key) ? key : null;
}

/** Whether an address is under the drafts', whatever follows: none of them is ever kept or reported. */
export const isFindingsDraftPath = (pathname: string): boolean => pathname.startsWith(`${DRAFT_PATH}/`);

/*
 * The views the proxy alone shows, at the address that was asked. No page's address looks like them, so asked for
 * directly each is a 404. Their folders have plain names: a view under a `%5F` folder is sent in two parts, the first
 * with a 200 of its own in place of the proxy's status.
 */

const DAY = /^\d{4}-\d{2}-\d{2}/;
/** The notice of a withdrawn page, by its key, with the day it was withdrawn (an ISO time) when that is known. */
export const findingsGonePath = (key: string, withdrawnAt: string | null): string =>
  `${FINDINGS_PATH}/gone/${DAY.exec(withdrawnAt ?? '')?.[0] ?? 'undated'}/${key}`;
/** The notice of a page whose state could not be read. */
export const FINDINGS_WAIT_PATH = `${FINDINGS_PATH}/wait`;
/** A page as the address with its ending, which names itself as the page's address. */
export const findingsSelfPath = (slug: string, ending: string): string => `${FINDINGS_PATH}/self/${slug}/${ending}`;

/** The one name of the view of every page, for the index and for its text copy. */
export const FINDINGS_ALL = 'all';
/** The index as a view with a name, so that no build makes it and it is kept in memory alone. */
export const FINDINGS_INDEX_VIEW_PATH = `${FINDINGS_PATH}/list/${FINDINGS_ALL}`;
/** The route of the text copies, by a page's key or `FINDINGS_ALL`. */
export const findingsTextViewPath = (key: string): string => `${FINDINGS_PATH}/text/${key}`;

/** The cache tag of the lists of the pages. */
export const FINDINGS_TAG = 'findings';
/** The cache tag of one page, by its slug or its month. */
export const findingsTag = (key: string): string => `${FINDINGS_TAG}:${key}`;

/** Whether a tag is the lists' or one page's, as the API sends it to expire. */
export function isFindingsTag(tag: string): boolean {
  if (tag === FINDINGS_TAG) return true;
  const key = tag.startsWith(`${FINDINGS_TAG}:`) ? tag.slice(FINDINGS_TAG.length + 1) : '';
  return key.length <= PART_MAX && (SLUG.test(key) || MONTH.test(key));
}
