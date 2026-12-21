import { ChevronDown } from 'lucide-react';

import { PILL, PILL_DONE, PILL_OPEN } from './round-pill';
import { cn } from '@/lib/utils';
import type { PullRequestRound } from '@/lib/workspace/pull-request/pull-request-page.types';
import { closedLineOf } from '@/lib/workspace/pull-request/pull-request-round-lines';
import { askedSummaryOf, isOpenRound } from '@/lib/workspace/pull-request/pull-request-rounds';

/** A round drawn as one row: sent, marked as not needed, or an open one the person closed. */
export function ClosedRound({
  round,
  now,
  mark,
  onOpen,
  onReopen,
}: {
  round: PullRequestRound;
  now: Date;
  mark: string;
  onOpen: () => void;
  onReopen?: (round: number) => void;
}) {
  const notNeeded = round.state === 'NOT_NEEDED';
  const open = isOpenRound(round);
  const first = round.asked.length ? `${askedSummaryOf(round.asked)}.` : (round.did ?? '');
  const second = closedLineOf(round, now);
  return (
    <li
      tabIndex={-1}
      className="flex flex-col gap-1.5 px-5 py-3.5 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:gap-4"
      data-round={round.n}
      data-round-state={round.state}
    >
      <span className="w-18 shrink-0 text-sm font-semibold text-foreground">Round {round.n}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        {first ? <span className="text-sm text-foreground">{first}</span> : null}
        <span className="text-sm text-muted-foreground">{second}</span>
        {notNeeded && onReopen ? (
          <button
            type="button"
            className="self-start text-sm font-semibold text-link hover:underline max-sm:min-h-11"
            onClick={() => onReopen(round.n)}
          >
            Open it again
          </button>
        ) : null}
      </span>
      <span
        className={cn(
          PILL,
          'self-start sm:self-center',
          notNeeded ? 'bg-muted text-muted-foreground' : open ? PILL_OPEN : PILL_DONE,
        )}
      >
        {mark}
      </span>
      {notNeeded ? null : (
        <button
          type="button"
          aria-expanded="false"
          aria-label={`Open round ${round.n}`}
          className="inline-grid size-6 shrink-0 place-items-center self-end text-muted-foreground max-sm:size-11 sm:self-center"
          onClick={onOpen}
        >
          <ChevronDown aria-hidden="true" className="size-4" />
        </button>
      )}
    </li>
  );
}
