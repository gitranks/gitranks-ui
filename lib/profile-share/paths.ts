/** The addresses of a profile's share picture, built here and nowhere else. */

/** The picture a posted link to a profile shows. Without a query it answers with a 308 to its current address. */
export const profileCardPath = (login: string) => `/profile/${encodeURIComponent(login)}/card.png`;

/** Whether a path is a profile's share picture, which keeps the headers its route gives it. */
export const isProfileCardPath = (pathname: string): boolean => /^\/profile\/[^/]+\/card\.png$/.test(pathname);
