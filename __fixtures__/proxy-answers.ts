import { NextRequest } from 'next/server';

import { routeStateOf, type Section } from '@/lib/proxy/rules';

type Asked = { cookie?: string; method?: string; accept?: string };

/** A session cookie, as Auth.js names it. */
export const SESSION = 'authjs.session-token=t';
/** Only the hint that there was a session. */
export const HINT = 'has-session=1';

export const requestOf = (path: string, { cookie, method = 'GET', accept }: Asked = {}) =>
  new NextRequest(`https://gitranks.com${path}`, {
    method,
    headers: { ...(cookie ? { cookie } : {}), ...(accept ? { accept } : {}) },
  });

/** What one section answers, as the proxy asks it: an address it does not own is a page. */
export const answersOf = (section: Section) => (path: string, asked?: Asked) =>
  routeStateOf(requestOf(path, asked), [], [section]);

/** The page as it is. */
export const PAGE = { kind: 'page', headers: {} };
/** The site's 404, kept by no shared cache. */
export const NOT_FOUND = { kind: 'missing' };

/** A Markdown copy, answered by its route handler. */
export const copyAt = (path: string) => ({ kind: 'show', path, cache: 'route' });
