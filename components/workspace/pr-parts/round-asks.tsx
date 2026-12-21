'use client';

import { type ReactNode, useId } from 'react';

import { PILL } from './round-pill';
import { Fold } from '@/components/workspace/pr-parts/round-replies';
import { cn } from '@/lib/utils';
import type { PullRequestRoundAsk } from '@/lib/workspace/pull-request/pull-request-page.types';
import {
  botCommentsOf,
  linkedOf,
  OFF_GITHUB,
  placeOf,
  whoOf,
} from '@/lib/workspace/pull-request/pull-request-round-lines';
import { githubUrlOf } from '@/lib/workspace/session/attempt-format';

function GitHubLink({ url, what }: { url: string; what: string }) {
  const safe = githubUrlOf(url);
  if (!safe) return null;
  return (
    <a
      href={safe}
      target="_blank"
      rel="noopener noreferrer"
      className="ms-auto shrink-0 text-xs font-semibold whitespace-nowrap text-link hover:underline"
    >
      GitHub <span aria-hidden="true">↗</span>
      <span className="sr-only">(opens {what} on GitHub)</span>
    </a>
  );
}

/** A person's words: who, where, three lines at most, and a link to GitHub. A review that asks for changes is marked. */
function AskFigure({ ask, after, id }: { ask: PullRequestRoundAsk; after?: ReactNode; id?: string }) {
  const review = ask.kind === 'changes_requested';
  return (
    <figure
      id={id}
      className={cn(
        'm-0 flex flex-col gap-1 rounded-lg border-l-[3px] bg-muted/40 px-3.5 py-2.5',
        review ? 'border-l-warning' : 'border-l-border',
      )}
      data-ask={ask.kind}
    >
      <figcaption className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <span className="font-semibold text-foreground">{whoOf(ask)}</span>
        {review ? (
          <span className={cn(PILL, 'bg-warning-soft text-warning-soft-foreground')}>Asked for changes</span>
        ) : null}
        <span className="text-muted-foreground">{placeOf(ask)}</span>
        {after}
        {OFF_GITHUB.has(ask.kind) ? null : <GitHubLink url={ask.url} what={linkedOf(ask)} />}
      </figcaption>
      {ask.excerpt ? (
        <blockquote className="m-0 line-clamp-3 text-sm text-foreground">“{ask.excerpt}”</blockquote>
      ) : null}
    </figure>
  );
}

/** Words that ask for nothing, each marked so, with "It does need an answer" when the page gives the press. */
export function AsksNothing({
  asks,
  onAsks,
}: {
  asks: readonly PullRequestRoundAsk[];
  onAsks?: (comment: string) => void;
}) {
  return asks.map((ask, index) => <AskNothing key={`${ask.id ?? ask.author}-${index}`} ask={ask} onAsks={onAsks} />);
}

/** One of them: its button names the words it is about (who, where, what), as several sit one under the other. */
function AskNothing({ ask, onAsks }: { ask: PullRequestRoundAsk; onAsks?: (comment: string) => void }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <AskFigure
        id={id}
        ask={ask}
        after={<span className={cn(PILL, 'bg-muted text-muted-foreground')}>No answer needed</span>}
      />
      {ask.id && onAsks ? (
        <button
          type="button"
          className="self-start text-sm font-semibold text-link hover:underline max-sm:min-h-11"
          aria-describedby={id}
          onClick={() => ask.id && onAsks(ask.id)}
        >
          It does need an answer
        </button>
      ) : null}
    </div>
  );
}

/**
 * The words on the pull request that ask for nothing from before any round was sent, oldest first: listed on the page
 * itself, under the rounds. Nothing without them.
 */
export function SinceOpened({
  since,
  onAsks,
}: {
  since: readonly PullRequestRoundAsk[];
  onAsks?: (comment: string) => void;
}) {
  const id = useId();
  if (!since.length) return null;
  return (
    <section className="flex flex-col gap-2" aria-labelledby={id} data-since-opened="">
      <h2 id={id} className="m-0 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        Since the pull request was opened
      </h2>
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-5">
        <AsksNothing asks={since} onAsks={onAsks} />
      </div>
    </section>
  );
}

/** What a round was asked, one by one: people's words in full, a bot folded to one row, checks named. */
export function AskedList({ asked, withChecks }: { asked: readonly PullRequestRoundAsk[]; withChecks: boolean }) {
  return (
    <>
      {asked.map((ask, index) => {
        const key = `${ask.kind}-${ask.id ?? ask.author}-${index}`;
        if (ask.kind === 'check_failed') {
          if (withChecks) return null;
          return (
            <p key={key} className="m-0 flex items-center gap-2 text-sm text-foreground">
              <span>
                The check <span className="font-mono text-xs font-semibold">{ask.author}</span> fails.
              </span>
              <GitHubLink url={ask.url} what={ask.author} />
            </p>
          );
        }
        if (ask.bot) {
          return (
            <Fold key={key} name={ask.author} tag="bot" line={botCommentsOf(ask)}>
              {ask.excerpt ? <p className="m-0 text-sm text-foreground">“{ask.excerpt}”</p> : null}
              <GitHubLink url={ask.url} what={`${ask.author}’s comments`} />
            </Fold>
          );
        }
        return <AskFigure key={key} ask={ask} />;
      })}
    </>
  );
}
