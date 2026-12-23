import type { PullRequestOnlyYou, PullRequestPage } from './pull-request-page.types';
import { githubUrlOf } from '@/lib/workspace/session/attempt-format';

/** The words of something only the person can do, by its kind: the box's title, its action and the second one. */
export type OnlyYouWords = {
  title: string;
  /** In place of the API's own line. */
  text?: string;
  action: string | null;
  alt?: string;
  external: boolean;
  /** The button of its row in "N more waiting"; null for none. */
  short: string | null;
  /** In the actions' place, when there is nothing to do. */
  note?: string;
};

const ONLY_YOU: Record<string, OnlyYouWords> = {
  cla: {
    title: 'Sign the project’s agreement',
    action: 'Sign it',
    external: true,
    short: 'Sign it',
  },
  dco: {
    title: 'Sign off your commits',
    action: 'Sign off and push',
    alt: 'Do it by hand',
    external: false,
    short: 'Sign off and push',
  },
  co_author: {
    title: 'Add the co-author line',
    action: 'Add it and push',
    external: false,
    short: 'Add it and push',
  },
  conversation: {
    title: 'A person asked you something',
    action: 'Answer on GitHub',
    external: true,
    short: 'Answer on GitHub',
  },
  title: {
    title: 'The title does not follow the project’s rule',
    action: 'Rename it',
    external: false,
    short: 'Rename it',
  },
  github: {
    title: 'Allow GitHub access',
    action: 'Allow GitHub access',
    external: false,
    short: 'Allow GitHub access',
  },
  check_yours: {
    title: 'A check needs you',
    action: 'See it on GitHub',
    external: true,
    short: 'See it on GitHub',
  },
  bot_blocked: {
    title: 'A bot asks for proof that the fix works',
    action: 'Prove it',
    external: false,
    short: 'Prove it',
  },
  replies_failed: {
    title: 'Replies did not post',
    action: 'Post them as one comment',
    alt: 'Try again',
    external: false,
    short: 'Post them as one comment',
  },
};

/**
 * The address an item only the person can do leads to, when it is safe to open: GitHub's own pages, or for a CLA (signed
 * on the service the project chose) any `https:` page. Null otherwise: the item then has no link.
 */
export function onlyYouUrlOf(item: Pick<PullRequestOnlyYou, 'kind' | 'url'>): string | null {
  if (item.kind !== 'cla') return githubUrlOf(item.url);
  try {
    return item.url && new URL(item.url).protocol === 'https:' ? item.url : null;
  } catch {
    return null;
  }
}

/**
 * The words of an item only the person can do; a kind this UI does not know gets GitHub's page, when it has one.
 * `proof`: what a bot's ask for proof says instead, by where the proof stands (`proofBoxWordsOf`).
 */
export function onlyYouWordsOf(
  item: Pick<PullRequestOnlyYou, 'kind' | 'url'>,
  proof?: Partial<OnlyYouWords> | null,
): OnlyYouWords {
  if (item.kind === 'bot_blocked' && proof) return { ...ONLY_YOU.bot_blocked, ...proof };
  return (
    ONLY_YOU[item.kind] ?? {
      title: 'Only you can do this',
      action: githubUrlOf(item.url) ? 'See it on GitHub' : null,
      external: true,
      short: 'See it on GitHub',
    }
  );
}

/**
 * The things only the person can do, those with nothing to press now after the others: the box leads with something to
 * do while there is one (a proof under way waits behind an agreement to sign).
 */
export function onlyYouInOrder(
  items: readonly PullRequestOnlyYou[],
  proof?: Partial<OnlyYouWords> | null,
): PullRequestOnlyYou[] {
  const has = (item: PullRequestOnlyYou) => onlyYouWordsOf(item, proof).action !== null;
  return [...items.filter(has), ...items.filter((item) => !has(item))];
}

/**
 * The things only the person can do that the box does not show: while the box is about one (`ONLY_YOU`), the others;
 * in any other state, all of them.
 */
export const moreWaitingOf = (page: Pick<PullRequestPage, 'box' | 'onlyYou'>): readonly PullRequestOnlyYou[] =>
  page.box === 'ONLY_YOU' ? page.onlyYou.slice(1) : page.onlyYou;
