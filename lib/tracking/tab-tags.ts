import { isLinkTag } from './link-tag';

/** The tags this tab reported, kept until it closes: each once, with the time it was reported. */
const TAB_TAGS_KEY = 'tracked_cta_short_ids_v1';
/** Set by the tab's first page: a referrer or a campaign on a later page is no arrival (a return from sign-in is not). */
const FIRST_PAGE_KEY = 'visit_first_page_v1';
/** Set by a tab whose first page had no session, until a page of it has one. */
const AWAITS_SIGN_IN_KEY = 'visit_awaits_sign_in_v1';
const MAX_TAGS = 50;

/** `at`: an ISO time; absent on an entry written before times were kept. */
export type TabTag = { tag: string; at?: string };

/** The list as stored, an older entry (the tag alone) included; what is not a tag is left out. */
export function tabTagsOf(stored: string | null): TabTag[] {
  if (!stored) return [];
  let list: unknown;
  try {
    list = JSON.parse(stored);
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  return list.flatMap((entry: unknown): TabTag[] => {
    if (isLinkTag(entry)) return [{ tag: entry }];
    const { tag, at } = (entry ?? {}) as { tag?: unknown; at?: unknown };
    if (!isLinkTag(tag)) return [];
    return [typeof at === 'string' ? { tag, at } : { tag }];
  });
}

/** This tab's tags, oldest first: the first is the post that brought the visitor. None with storage off. */
export function readTabTags(): TabTag[] {
  try {
    return tabTagsOf(window.sessionStorage.getItem(TAB_TAGS_KEY));
  } catch {
    return [];
  }
}

/** What this tab remembers of its arrival: its first tag and when. For a browser that keeps no first-touch cookie. */
export function readTabTouch(): { tag: string; landedAt: string } | undefined {
  const [first] = readTabTags();
  return first?.at ? { tag: first.tag, landedAt: first.at } : undefined;
}

/** Adds a tag, reported now. The first one always stays; of the rest, the newest. */
export function keepTabTag(tag: string, now: Date) {
  const [first, ...rest] = [...readTabTags(), { tag, at: now.toISOString() }];
  try {
    window.sessionStorage.setItem(TAB_TAGS_KEY, JSON.stringify([first, ...rest.slice(1 - MAX_TAGS)]));
  } catch {
    // Storage is off: the tag is counted again when the page is opened again.
  }
}

/** Whether this is the first page the tab loads; asked once a page, since it marks the tab. No with storage off. */
export function takeFirstPage(): boolean {
  try {
    if (window.sessionStorage.getItem(FIRST_PAGE_KEY)) return false;
    window.sessionStorage.setItem(FIRST_PAGE_KEY, '1');
    return true;
  } catch {
    return false;
  }
}

/** Whether this page is the first signed-in one of a tab that landed signed out: true once a tab. No with storage off. */
export function takeSignInPage(firstPage: boolean, signedIn: boolean): boolean {
  try {
    if (!signedIn) {
      if (firstPage) window.sessionStorage.setItem(AWAITS_SIGN_IN_KEY, '1');
      return false;
    }
    if (!window.sessionStorage.getItem(AWAITS_SIGN_IN_KEY)) return false;
    window.sessionStorage.removeItem(AWAITS_SIGN_IN_KEY);
    return true;
  } catch {
    return false;
  }
}
