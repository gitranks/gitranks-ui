/**
 * A sign-in started from the deal leaves a mark in the tab's session storage, so the page it returns to can take the
 * next step by itself: check the star and start, or ask for it. One mark, for the page it was started on. Storage can
 * be missing or refuse access (private modes, blocked site data): then there is no mark, and the visitor presses again.
 *
 * The mark alone does not say the sign-in went through: given up at GitHub, it is still there, and a visitor whose
 * session was valid is still signed in. So the sign-in returns to an address only a finished one reaches, with the
 * mark's time in it (`?signed-in=<at>`), and only that address with that mark counts.
 */

type StorageOf = () => Storage;

const sessionStorageOf: StorageOf = () => window.sessionStorage;

const KEY = 'daily-updates-deal';

/** How long a mark waits for the sign-in to come back; an older one is from an earlier visit and is dropped. */
export const DEAL_SIGN_IN_TTL = 15 * 60_000;

/** The page a mark names: `profile:octo-dev`, `repo:acme/fastqueue` or `package:npm/left-pad`, in any letter case. */
export const dealPageOf = (kind: 'profile' | 'repo' | 'package', name: string) => `${kind}:${name}`.toLowerCase();

/** Marks a sign-in from the deal on this page, just before it starts. */
export function keepDealSignIn(page: string, now: number, storage: StorageOf = sessionStorageOf) {
  try {
    storage().setItem(KEY, JSON.stringify({ page, at: now }));
  } catch {
    // No storage, no mark.
  }
}

/** What the return address carries: the time of the mark its sign-in was started with. */
export const DEAL_RETURN_PARAM = 'signed-in';

/** Where a sign-in marked at `at` returns: this page's own path, query and hash (never another site's) with its time. */
export function dealReturnPathOf(href: string, at: number): string {
  const url = new URL(href);
  url.searchParams.set(DEAL_RETURN_PARAM, String(at));
  return `${url.pathname}${url.search}${url.hash}`;
}

/** The time a return address carries (null on any other), and the address without it, to put in its place. */
export function dealReturnOf(href: string): { returned: string | null; cleaned: string } {
  const url = new URL(href);
  const returned = url.searchParams.get(DEAL_RETURN_PARAM);
  url.searchParams.delete(DEAL_RETURN_PARAM);
  return { returned, cleaned: `${url.pathname}${url.search}${url.hash}` };
}

const parse = (raw: string): { page?: unknown; at?: unknown } => {
  try {
    const mark: unknown = JSON.parse(raw);
    return mark && typeof mark === 'object' ? mark : {};
  } catch {
    return {};
  }
};

/**
 * Whether this page came back from a finished sign-in that started at the deal on this page, once: `returned` is the
 * time its address carries (`dealReturnOf`), null when it is no return. A mark for this page is removed when read,
 * finished or not, and an old or broken one is dropped. A fresh mark of another page stays for that page.
 */
export function takeDealSignIn(
  page: string,
  now: number,
  returned: string | null,
  storage: StorageOf = sessionStorageOf,
): boolean {
  try {
    const store = storage();
    const raw = store.getItem(KEY);
    if (raw === null) {
      return false;
    }

    const mark = parse(raw);
    const age = typeof mark.at === 'number' ? now - mark.at : Number.NaN;
    const fresh = age >= 0 && age <= DEAL_SIGN_IN_TTL;
    if (fresh && mark.page !== page) {
      return false;
    }

    store.removeItem(KEY);
    return fresh && returned === String(mark.at);
  } catch {
    return false;
  }
}

/** Drops this page's mark: the visitor closed what offered the sign-in. */
export const dropDealSignIn = (page: string, now: number) => void takeDealSignIn(page, now, null);
