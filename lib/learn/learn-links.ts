import type { Route } from 'next';

import { CONTACT_EMAIL } from '@/lib/legal';
import type { PrRef } from '@/lib/workspace/pull-request/pr-feedback';

/** Learn home for a learner; the landing for everyone else. */
export const LEARN_HOME_PATH = '/learn' as Route;

/** The issues a learner can take. */
export const LEARN_ISSUES_PATH = '/learn/issues' as Route;

/** A lesson's page. */
export const learnLessonPath = (slug: string) => `/learn/lessons/${encodeURIComponent(slug)}` as Route;

/** A repository's `owner/name` as two address segments, each encoded. */
export const repoSegments = ({ owner, name }: { owner: string; name: string }) =>
  `${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;

/** A fix made with Learn, its "Learn from it" view: `/learn/fixes/<owner>/<repo>/<number>`. */
export function learnFixPath({ nameWithOwner, number }: PrRef): Route {
  const [owner = '', name = ''] = nameWithOwner.split('/');
  return `/learn/fixes/${repoSegments({ owner, name })}/${number}` as Route;
}

/** A fix's walkthrough, public once its pull request is open: `/learn/fixes/<owner>/<repo>/<number>/walkthrough`. */
export const learnFixWalkthroughPath = (pr: PrRef) => `${learnFixPath(pr)}/walkthrough` as Route;

/** A person's answers to a fix's walkthrough: `…/walkthrough/by/<login>`. */
export const learnFixAnswersPath = (pr: PrRef, login: string) =>
  `${learnFixWalkthroughPath(pr)}/by/${encodeURIComponent(login)}` as Route;

/** "Report a mistake" on a lesson: an email to us, its subject naming the lesson. */
export const lessonMistakeHref = (title: string) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`A mistake in the lesson "${title}"`)}`;

/**
 * The query a link from Learn adds to a page both products share (Settings, the pull requests, the Agent page), so the
 * page shows Learn's bar.
 */
export const FROM_LEARN = 'learn';

/** A shared page's address as Learn links to it: `?from=learn`, before the hash. */
export function fromLearn(path: string): Route {
  const [base, hash] = path.split('#', 2);
  const joined = `${base}${base.includes('?') ? '&' : '?'}from=${FROM_LEARN}`;
  return (hash === undefined ? joined : `${joined}#${hash}`) as Route;
}

/** Settings, reached from Learn. */
export const LEARN_SETTINGS_PATH = fromLearn('/my/settings');

/** Learn's group in Settings: its anchor, and the address that lands on it from Learn. */
export const LEARN_PREFERENCES_ID = 'learn-preferences';

export const LEARN_PREFERENCES_PATH = fromLearn(`/my/settings#${LEARN_PREFERENCES_ID}`);

/** The person's pull requests, reached from Learn. */
export const LEARN_PULL_REQUESTS_PATH = fromLearn('/my/pull-requests');
