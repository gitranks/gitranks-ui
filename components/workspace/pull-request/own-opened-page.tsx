import { PullRequestIssueCard } from '@/components/workspace/pr-parts/issue-card';
import type { ContributeAttemptDetail } from '@/lib/workspace/contribute.types';
import { WORKSPACE_PATHS } from '@/lib/workspace/paths';
import { ownOpenedStateOf, sayLineOf } from '@/lib/workspace/pull-request/own-opened';
import type { OwnOpened } from '@/lib/workspace/pull-request/pull-request-page.types';
import { githubUrlOf } from '@/lib/workspace/session/attempt-format';

/**
 * The page of a pull request the person's own agent opened: where it stands, what it needs, the sentence to say to the
 * agent, and GitHub. It has no button: the work goes on in the agent.
 */
export function OwnOpenedPage({
  repo,
  issue,
  title,
  pullRequest,
  waits,
  complete = true,
  stopped = false,
  now,
}: {
  repo: string;
  issue: number;
  title: string;
  pullRequest: NonNullable<ContributeAttemptDetail['pullRequest']>;
  /** What it needs; null when nothing waits, or it was not read (`complete` false). */
  waits: OwnOpened | null;
  complete?: boolean;
  /** A maintainer stopped GitRanks work on it. */
  stopped?: boolean;
  now: Date;
}) {
  const github = githubUrlOf(pullRequest.url);
  const open = pullRequest.state === 'OPEN';
  const needs = open && !stopped ? (waits?.needs ?? null) : null;
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5" data-own-opened="">
      <PullRequestIssueCard
        page={{
          repo,
          issueNumber: issue,
          issueTitle: title,
          number: pullRequest.number,
          url: pullRequest.url,
          hosted: false,
          lesson: null,
          lessonConfirmed: false,
        }}
        backHref={WORKSPACE_PATHS.pullRequests}
      />
      <section className="flex flex-col items-start gap-2 rounded-xl border bg-card p-5">
        <h2 className="m-0 text-lg font-semibold">
          {needs ?? (open && stopped ? 'GitRanks work stopped' : ownOpenedStateOf(pullRequest, now, complete))}
        </h2>
        {needs && waits?.say ? <p className="m-0 font-medium">{sayLineOf(waits.say)}</p> : null}
        {open && !stopped && !needs && !complete ? (
          <p className="m-0 font-medium">
            We could not read what it needs just now. Reload the page, or look on GitHub.
          </p>
        ) : null}
        <p className="m-0 text-sm text-muted-foreground">
          {stopped
            ? 'Your own agent opened this pull request. A maintainer asked GitRanks to stop work on it, and it stays as it is on GitHub.'
            : 'Your own agent opened this pull request. The work on it goes on in your agent, not here.'}
        </p>
        {github ? (
          <a
            href={github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-link hover:underline"
          >
            See it on GitHub ↗<span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : null}
      </section>
    </div>
  );
}
