/**
 * The addresses of the project's accounts whose handle can change. A handle is only a name: a Bluesky account keeps
 * its permanent id (`did:plc:…`) for ever, and an address built from the id opens under any handle.
 */

/** The permanent id of the project's Bluesky account; null until it is known, and then the handle is linked. */
export const BLUESKY_ACCOUNT_ID: string | null = 'did:plc:ua3a5aip36pfprlorqzdp2cr';

const BLUESKY_HANDLE = 'gitranks.bsky.social';
const BLUESKY_PROFILES = 'https://bsky.app/profile';
const BLUESKY_POST = /^https:\/\/bsky\.app\/profile\/[^/?#]+\/post\/([A-Za-z0-9._~:-]+)$/;

/** The account's page, by its permanent id when that is known. */
export const blueskyProfileUrl = (accountId: string | null = BLUESKY_ACCOUNT_ID): string =>
  `${BLUESKY_PROFILES}/${accountId ?? BLUESKY_HANDLE}`;

/**
 * The address of one of our own Bluesky posts: the account's id and the post's own id, whatever handle the stored
 * address holds. Without the account's id, or for an address of another shape, the stored address stays.
 */
export const blueskyPostUrl = (storedUrl: string, accountId: string | null = BLUESKY_ACCOUNT_ID): string => {
  const postId = BLUESKY_POST.exec(storedUrl)?.[1];
  return accountId && postId ? `${blueskyProfileUrl(accountId)}/post/${postId}` : storedUrl;
};

/** The project's Mastodon account as the `fediverse:creator` tag names one: Mastodon credits it beside a shared link. */
export const FEDIVERSE_CREATOR = '@github_pulse@mastodon.social';
