/*
 * The tag of a link we posted: `?t=` and 8 characters, or, on a page that gives its own path (`data-page-path`), 4
 * characters after one `-` at the end of the address. It names a post, never a person.
 */

/** The query parameter a tag travels in. */
export const TAG_PARAM = 't';

const QUERY_TAG = /^[\w-]{8}$/;
const PATH_TAG = /^[a-z0-9]{4}$/;

/** Whether a value has the shape of a tag, in either form: one that came by a path goes on to another site as `?t=`. */
export const isLinkTag = (value: unknown): value is string =>
  typeof value === 'string' && (QUERY_TAG.test(value) || PATH_TAG.test(value));

/** The tag at the end of an address whose page's own path is `pagePath`, or null. */
export function pathTagOf(pathname: string, pagePath: string | null | undefined): string | null {
  if (!pagePath || !pathname.startsWith(`${pagePath}-`)) return null;
  const ending = pathname.slice(pagePath.length + 1);
  return PATH_TAG.test(ending) ? ending : null;
}

const OTHER_SITE_HOSTS = ['roleford.com', 'www.roleford.com'];

/** A link to roleford.com with a post's tag on it; null for any other link. */
export function taggedLinkOf(href: string, tag: string): string | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  if (!OTHER_SITE_HOSTS.includes(url.hostname)) return null;
  url.searchParams.set(TAG_PARAM, tag);
  return url.href;
}
