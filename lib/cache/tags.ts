/*
 * The cache tags more than one domain sets, and those of pages that belong to no domain's folder. A tag of one domain
 * alone stays in that domain's `paths.ts` or `tags.ts`. This folder imports no domain, so any of them may read these.
 */

/** An organization's cache tag: its page, its reads and its badges' facts. */
export const orgTag = (login: string) => `org:${login}`;

/** The cache tag of the page that lists GitRanks' posts. */
export const insightsTag = 'insights';

/** The cache tag of every page that lists Learn's courses. */
export const LEARN_COURSES_TAG = 'learn:courses';

/**
 * The cache tag of a person's public Skills reads, by login in lower case (GitHub's logins are not case-sensitive, and
 * an address keeps the case the visitor typed). Hiding or showing their page expires it.
 */
export const skillsTag = (login: string) => `skills:${login.toLowerCase()}`;
