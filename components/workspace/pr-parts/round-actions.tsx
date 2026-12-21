'use client';

import { type ReactNode, useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { type ReplyPresses, SMALL, SMALL_MAIN } from '@/components/workspace/pr-parts/round-replies';
import { CopyButton } from '@/components/workspace/ui/copy-button';
import type { PullRequestRound } from '@/lib/workspace/pull-request/pull-request-page.types';
import { NOT_NEEDED_REASONS, sendRoundLabelOf } from '@/lib/workspace/pull-request/pull-request-rounds';
import type { PullRequestRoundNotNeeded } from '@/types/generated/graphql';

/** What the rounds' buttons do: the page sends each press to the API and draws the page it answers. */
export type RoundPresses = ReplyPresses & {
  onStartRound?: (round: number) => void;
  onSendRound?: (round: number) => void;
  onSendBack?: (round: number) => void;
  onMarkNotNeeded?: (round: number, reason: PullRequestRoundNotNeeded) => void;
  onReopen?: (round: number) => void;
  /** "It does need an answer", on a comment that asks for nothing. */
  onAsks?: (comment: string) => void;
};

/** The round asks why it is not needed, in the buttons' place. */
export function WhyNotNeeded({
  round,
  onPick,
  onKeep,
}: {
  round: number;
  onPick: (reason: PullRequestRoundNotNeeded) => void;
  onKeep: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="flex flex-col gap-2.5 border-t pt-4" data-why-not-needed="">
      <h4 ref={heading} tabIndex={-1} className="m-0 text-sm font-semibold text-foreground outline-none">
        Why is round {round} not needed?
      </h4>
      <fieldset
        className="m-0 flex min-w-0 flex-wrap gap-2 border-0 p-0"
        aria-label={`Why round ${round} is not needed`}
      >
        {NOT_NEEDED_REASONS.map(({ reason, text }) => (
          <Button
            key={reason}
            type="button"
            variant="outline"
            className="h-9 rounded-full px-3.5 max-sm:min-h-11"
            onClick={() => onPick(reason)}
          >
            {text}
          </Button>
        ))}
        <Button type="button" variant="ghost" className={SMALL} onClick={onKeep}>
          Keep the round
        </Button>
      </fieldset>
    </div>
  );
}

/** A round's actions: its own (the same as the box's), and "Mark as not needed" or "Send it back to your agent". */
export function RoundActions({
  round,
  starts,
  onAsk,
  ...presses
}: { round: PullRequestRound; starts: boolean; onAsk: () => void } & RoundPresses) {
  const actions: ReactNode[] = [];
  if (round.state === 'WAITING') {
    if (starts && presses.onStartRound) {
      actions.push(
        <Button key="start" type="button" className={SMALL_MAIN} onClick={() => presses.onStartRound?.(round.n)}>
          Start round {round.n}
        </Button>,
      );
    } else if (!starts && round.prompt) {
      actions.push(
        <CopyButton key="copy" text={round.prompt} label="Copy the prompt" variant="default" className={SMALL_MAIN} />,
      );
    }
  }
  if (round.state === 'READY') {
    if (presses.onSendRound) {
      actions.push(
        <Button key="send" type="button" className={SMALL_MAIN} onClick={() => presses.onSendRound?.(round.n)}>
          {sendRoundLabelOf(round)}
        </Button>,
      );
    }
    if (presses.onSendBack) {
      actions.push(
        <Button
          key="back"
          type="button"
          variant="outline"
          className={SMALL}
          onClick={() => presses.onSendBack?.(round.n)}
        >
          Send it back to your agent
        </Button>,
      );
    }
  } else if (presses.onMarkNotNeeded) {
    actions.push(
      <Button key="mark" type="button" variant="outline" className={SMALL} onClick={onAsk}>
        Mark as not needed
      </Button>,
    );
  }
  if (!actions.length) return null;
  return <div className="flex flex-wrap items-center gap-2.5 border-t pt-4">{actions}</div>;
}
