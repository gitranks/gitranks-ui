import type { OwnOpened, PullRequestList, PullRequestListRow } from './pull-request-page.types';
import { onDayOf } from './pull-request-words';
import type { ContributeAttemptPullRequestFieldsFragment } from '@/lib/workspace/graphql/attempt.generated';
import type { OwnOpenedPullRequestsQuery } from '@/lib/workspace/graphql/pull-request.generated';
import type { ContributeNeedsYouKind } from '@/types/generated/graphql';

/*
 * A pull request the person's own agent opened on GitHub itself. GitRanks follows it and does nothing on it: the site
 * shows where it stands and what it needs, and the person hands that to their agent in one sentence.
 */

/** The person's own-agent pull requests, by their attempt. */
export type OwnOpenedRead = {
  opened: ReadonlyMap<string, OwnOpened>;
  /** Whether everything that needs the person was read: without it, a pull request with no need may still have one. */
  complete: boolean;
};

/** What waits on the pull request, one short line for each kind. */
const NEEDS: Partial<Record<ContributeNeedsYouKind, string>> = {
  CHANGES: 'A reviewer asked for changes',
  COMMENT: 'A comment waits for an answer',
  CONVERSATION: 'A comment waits for an answer',
  CHECK: 'A check fails',
  CHECK_YOURS: 'A check waits for something only you can do',
  AGREEMENT: 'The project asks you to sign its contributor agreement',
  CLA: 'The project asks you to sign its contributor agreement',
  DCO: 'The project asks for a sign-off on the commits',
  TITLE: 'The title does not follow the project’s rules',
  DESCRIPTION: 'The description does not follow the project’s template',
  CHANGELOG: 'The project asks for a changelog entry',
  BOT: 'A review bot blocks the merge',
  SILENT: 'No one has looked at it for 30 days',
  REPO_OUT: 'The project asked GitRanks to stop',
};

/** For a kind this page has no line for. */
const SOMETHING = 'Something on GitHub waits for you';
const CONFLICT = 'It conflicts with the project’s main code';

type NeedsYouItem = NonNullable<NonNullable<OwnOpenedPullRequestsQuery['contributeNeedsYou']>['items']>[number];

function needsLineOf({ kind, more, facts }: NeedsYouItem): string {
  const line = facts?.conflict ? CONFLICT : (NEEDS[kind] ?? SOMETHING);
  return more > 0 ? `${line}, and ${more} more` : line;
}

/** "Say to your agent: resolve my pull requests". */
export const sayLineOf = (say: string) => `Say to your agent: ${say}`;

/** Where the pull request stands, when nothing waits on it; `complete` false when that could not be read. */
export function ownOpenedStateOf(
  pr: Pick<ContributeAttemptPullRequestFieldsFragment, 'state' | 'mergedAt' | 'closedAt'>,
  now: Date,
  complete = true,
): string {
  if (pr.state === 'MERGED') return pr.mergedAt ? `Merged ${onDayOf(pr.mergedAt, now)}` : 'Merged';
  if (pr.state === 'CLOSED') {
    return pr.closedAt ? `Closed without merging ${onDayOf(pr.closedAt, now)}` : 'Closed without merging';
  }
  return complete ? 'Pull request open · waiting for a maintainer' : 'Pull request open';
}

/** The own-agent pull requests in the answer; a part the API did not answer leaves out what it would have said. */
export function ownOpenedOf(answer: OwnOpenedPullRequestsQuery | null | undefined): OwnOpenedRead {
  const opened = new Map<string, OwnOpened>();
  for (const { attemptId, openedBy } of answer?.contributeContributions?.items ?? []) {
    if (openedBy === 'AGENT') opened.set(attemptId, { needs: null, say: null });
  }
  for (const item of answer?.contributeNeedsYou?.items ?? []) {
    const say = item.facts?.sayToAgent?.trim();
    if (item.attemptId && say) opened.set(item.attemptId, { needs: needsLineOf(item), say, since: item.since });
  }
  return { opened, complete: answer?.contributeNeedsYou?.complete === true };
}

/** A row that may be one of them: an open or ended pull request of the person's own agent. */
export const maybeOwnOpened = (row: Pick<PullRequestListRow, 'number' | 'costUsd'>): boolean =>
  row.number !== null && row.costUsd === null;

/**
 * One row marked. What it needs decides its group: a need the list's own read does not know (a conflict, a project's
 * rule) brings an open one to "Needs you", from when that wait started. One the list puts there while the other read
 * names no need stays as the list says: its button opens the pull request's short page.
 */
function markedRowOf(row: PullRequestListRow, found: OwnOpened, complete: boolean): PullRequestListRow {
  if (row.group === 'ENDED') return { ...row, ownOpened: { needs: null, say: null } };
  if (found.needs) {
    const since = row.group === 'NEEDS_YOU' ? row.since : (found.since ?? row.since);
    return { ...row, ownOpened: found, group: 'NEEDS_YOU', mark: 'NEEDS_YOU', since };
  }
  if (row.group === 'NEEDS_YOU') return row;
  return { ...row, ownOpened: complete ? found : { ...found, unread: true } };
}

/** The rows with the own-agent pull requests marked; as they are without the read. */
export function withOwnOpened<List extends Pick<PullRequestList, 'rows'>>(
  list: List,
  read: OwnOpenedRead | null,
): List {
  if (!read?.opened.size) return list;
  return {
    ...list,
    rows: list.rows.map((row) => {
      const found = read.opened.get(row.attemptId);
      return found ? markedRowOf(row, found, read.complete) : row;
    }),
  };
}
