'use client';

import { useEffect, useId, useRef, useState } from 'react';

import { ClosedRound } from './closed-round';
import { OpenRound, type RoundsPage } from './open-round';
import type { RoundPresses } from './round-actions';
import type { PullRequestLinks } from '@/lib/workspace/pull-request/pull-request-page';
import type { PullRequestRound } from '@/lib/workspace/pull-request/pull-request-page.types';
import {
  isOpenRound,
  ROUND_STATE_WORDS,
  reopensRounds,
  sentRoundMarkOf,
} from '@/lib/workspace/pull-request/pull-request-rounds';
import type { PullRequestRoundNotNeeded } from '@/types/generated/graphql';

export type RoundsListProps = RoundPresses & {
  page: RoundsPage;
  now: Date;
  links?: PullRequestLinks;
  /** The catalogue's states: the round that asks why it is not needed, the rounds drawn open. */
  initialAsking?: number | null;
  initialOpen?: number[];
};

/** Gives a round's row the focus. */
const focusRowIn = (list: HTMLElement | null, n: number) =>
  list?.querySelector<HTMLElement>(`[data-round="${n}"]`)?.focus();

/**
 * "Rounds with the project", newest first. A round is what one answer to the maintainers takes. An open round is drawn
 * open: what was asked (a person's words as three lines at most, a review that asks for changes as one block, a bot
 * folded to one row, the checks), what the agent did, and its actions; the person sends it as a whole, and can edit
 * a reply or leave one out first. A sent round closes to one row; one with words that ask for nothing since stays
 * open to show them. Whether a round is open follows the data as it changes, unless the person opened or closed that
 * round themselves. "Mark as not needed" asks why in the buttons' place; the focus then goes back to the round's row.
 */
export function RoundsList({ page, now, links = {}, initialAsking = null, initialOpen, ...presses }: RoundsListProps) {
  const rounds = [...page.rounds].sort((a, b) => b.n - a.n);
  const id = useId();
  // The person's own openings and closings; every other round is open while it is open or has words since.
  const [toggled, setToggled] = useState<ReadonlyMap<number, boolean>>(
    () => new Map((initialOpen ?? []).map((n) => [n, true])),
  );
  const [asking, setAsking] = useState<number | null>(initialAsking);
  const list = useRef<HTMLUListElement>(null);
  // The round whose reason was just picked: its row takes the focus, now and once the page draws the round anew.
  const picked = useRef<number | null>(null);
  useEffect(() => {
    if (picked.current !== null && asking === null) focusRowIn(list.current, picked.current);
  }, [asking]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the rounds changing is what moves the focus again.
  useEffect(() => {
    if (picked.current === null) return;
    focusRowIn(list.current, picked.current);
    picked.current = null;
  }, [page.rounds]);
  if (!rounds.length) return null;
  const isOpen = (round: PullRequestRound) => toggled.get(round.n) ?? (isOpenRound(round) || round.since.length > 0);
  const toggle = (n: number, to: boolean) => setToggled((was) => new Map(was).set(n, to));
  const markNotNeeded = presses.onMarkNotNeeded
    ? (n: number, reason: PullRequestRoundNotNeeded) => {
        picked.current = n;
        presses.onMarkNotNeeded?.(n, reason);
      }
    : undefined;
  const markOf = (round: PullRequestRound) =>
    round.state === 'SENT' ? sentRoundMarkOf(round, page) : ROUND_STATE_WORDS[round.state];
  return (
    <section className="flex flex-col gap-2" aria-labelledby={id} data-rounds="">
      <h2 id={id} className="m-0 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        Rounds with the project
      </h2>
      <ul ref={list} className="m-0 list-none divide-y overflow-hidden rounded-xl border bg-card p-0">
        {rounds.map((round) =>
          isOpen(round) && round.state !== 'NOT_NEEDED' ? (
            <OpenRound
              key={round.n}
              round={round}
              page={page}
              now={now}
              links={links}
              mark={markOf(round)}
              asking={asking === round.n}
              setAsking={(to) => setAsking(to ? round.n : null)}
              onClose={() => toggle(round.n, false)}
              {...presses}
              onMarkNotNeeded={markNotNeeded}
            />
          ) : (
            <ClosedRound
              key={round.n}
              round={round}
              now={now}
              mark={markOf(round)}
              onOpen={() => toggle(round.n, true)}
              onReopen={reopensRounds(page) ? presses.onReopen : undefined}
            />
          ),
        )}
      </ul>
    </section>
  );
}
