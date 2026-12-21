import type { ShareCardTheme, ShareCardVariant } from './share-card.types';

/*
 * The addresses of a profile's share picture, and of a link that carries a choice of it; built here and nowhere else.
 * Read by the proxy: types alone from the picture's rules.
 */

/** What a link or the picture's address asks for; what is left out is the automatic lead, in light. */
export type ShareCardAsked = { lead?: ShareCardVariant | null; theme?: ShareCardTheme | null };

/** A query of the parts there are, `?` included; empty without any. */
function queryOf(parts: Record<string, string | null | undefined>): string {
  const query = new URLSearchParams(Object.entries(parts).flatMap(([name, value]) => (value ? [[name, value]] : [])));
  return query.size ? `?${query}` : '';
}

const darkOf = (theme: ShareCardAsked['theme']) => (theme === 'dark' ? theme : null);

const profilePath = (login: string) => `/profile/${encodeURIComponent(login)}`;

/**
 * The picture a posted link to a profile shows: the automatic one in light, or the one asked for. Without its current
 * version it answers with a 308 to its current address.
 */
export const profileCardPath = (login: string, { lead, theme }: ShareCardAsked = {}, version?: string) =>
  `${profilePath(login)}/card.png${queryOf({ lead, theme: darkOf(theme), v: version })}`;

/** The link to a profile whose preview shows the picture asked for: the plain profile for the automatic one in light. */
export const profileSharePath = (login: string, { lead, theme }: ShareCardAsked = {}) =>
  `${profilePath(login)}${queryOf({ card: lead, theme: darkOf(theme) })}`;

/** Whether a path is a profile's share picture, which keeps the headers its route gives it. */
export const isProfileCardPath = (pathname: string): boolean => /^\/profile\/[^/]+\/card\.png$/.test(pathname);

/** The shape of a lead's id; whether the profile has it is the picture's to say. GitHub's longest language name is 40. */
const LEAD_ID = /^(?:(?:global|country)-[scf]|(?:country-)?lang:.{1,60}|tier|numbers)$/;

/** The path part that stands for the automatic lead. */
const AUTOMATIC = 'auto';

/** A profile's own page, and that path with a trailing slash. */
const PROFILE_PAGE = /^\/profile\/([^/]+)\/?$/;

/**
 * Where a profile's link with a choice is drawn: `/profile/<login>/shared/<lead>/<theme>`, the same page with the
 * chosen picture in its preview, so the plain page stays cached and never reads a query. `null` for any other address,
 * a choice that names nothing too. Only the proxy sends anyone there; asked for by itself the path is a 404.
 */
export function sharedProfileRewriteOf(pathname: string, search: URLSearchParams): string | null {
  const login = PROFILE_PAGE.exec(pathname)?.[1];
  if (!login) return null;
  const card = search.get('card');
  const lead = card && LEAD_ID.test(card) ? card : null;
  const dark = search.get('theme') === 'dark';
  if (!lead && !dark) return null;
  return `/profile/${login}/shared/${encodeURIComponent(lead ?? AUTOMATIC)}/${dark ? 'dark' : 'light'}`;
}

/** Whether a path is where a link with a choice is drawn, which nobody is sent to by its own address. */
export const isSharedProfilePath = (pathname: string): boolean => /^\/profile\/[^/]+\/shared(?:\/|$)/.test(pathname);

/** The choice such a path's parts carry, as the picture's rules take it. */
export function sharedChoiceOf(lead: string, theme: string): { lead: string | null; theme: string } {
  try {
    const id = decodeURIComponent(lead);
    return { lead: id === AUTOMATIC ? null : id, theme };
  } catch {
    return { lead: null, theme };
  }
}
