import { ChevronUp } from 'lucide-react';
import type { ReactNode } from 'react';

import { RoundActions, type RoundPresses, WhyNotNeeded } from './round-actions';
import { AskedList, AsksNothing } from './round-asks';
import { PILL, PILL_DONE, PILL_OPEN } from './round-pill';
import { ChecksLine } from '@/components/workspace/pr-parts/checks-line';
import { Fold, Replies } from '@/components/workspace/pr-parts/round-replies';
import { PageLink } from '@/components/workspace/ui/page-link';
import { upperFirst } from '@/lib/text/words';
import { cn } from '@/lib/utils';
import type { PullRequestLinks } from '@/lib/workspace/pull-request/pull-request-page';
import type {
  PullRequestChecks,
  PullRequestPage,
  PullRequestRound,
} from '@/lib/workspace/pull-request/pull-request-page.types';
import { sentLineOf } from '@/lib/workspace/pull-request/pull-request-round-lines';
import { askedSummaryOf, isOpenRound, sendsOf, startsRounds } from '@/lib/workspace/pull-request/pull-request-rounds';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h4 className="m-0 text-sm font-semibold text-foreground">{title}</h4>
      {children}
    </div>
  );
}

/** What the rounds read of the page. */
export type RoundsPage = Pick<PullRequestPage, 'rounds' | 'box' | 'hosted' | 'made' | 'checks'>;

/** A round drawn open: what was asked, what the agent did, the checks, what came after, and its actions. */
export function OpenRound({
  round,
  page,
  now,
  links,
  mark,
  asking,
  setAsking,
  onClose,
  ...presses
}: {
  round: PullRequestRound;
  page: RoundsPage;
  now: Date;
  links: PullRequestLinks;
  mark: string;
  asking: boolean;
  setAsking: (asking: boolean) => void;
  onClose: () => void;
} & RoundPresses) {
  const open = isOpenRound(round);
  const checks: PullRequestChecks | null = open ? page.checks : null;
  const summary = round.asked.length ? askedSummaryOf(round.asked) : (round.did ?? '');
  const folded = round.state === 'READY' || round.state === 'SENT';
  const sends = sendsOf(round);
  return (
    <li
      tabIndex={-1}
      className="flex flex-col gap-5 p-5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      data-round={round.n}
      data-round-state={round.state}
    >
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className="m-0 text-base font-semibold text-foreground">Round {round.n}</h3>
          <span className="text-sm text-muted-foreground">{summary}</span>
        </div>
        <span className={cn(PILL, open ? PILL_OPEN : PILL_DONE)}>{mark}</span>
        <button
          type="button"
          aria-expanded="true"
          aria-label={`Close round ${round.n}`}
          className="inline-grid size-6 shrink-0 place-items-center text-muted-foreground max-sm:size-11"
          onClick={onClose}
        >
          <ChevronUp aria-hidden="true" className="size-4" />
        </button>
      </div>
      {round.asked.length ? (
        <Section title="What was asked">
          {folded ? (
            <Fold name={summary}>
              <AskedList asked={round.asked} withChecks={false} />
            </Fold>
          ) : (
            <AskedList asked={round.asked} withChecks={!!checks} />
          )}
        </Section>
      ) : null}
      {folded && (round.commits || round.did || round.replies.length) ? (
        <Section title="What your agent did">
          <div className="flex flex-col gap-1.5 rounded-lg border px-3.5 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="text-sm text-foreground">
                {round.state === 'SENT' ? sentLineOf(round, now) : sends ? upperFirst(sends) : 'Nothing to send.'}
              </span>
              {round.commits && links.change ? (
                <PageLink className="text-sm font-semibold text-link hover:underline" href={links.change}>
                  Read the change
                </PageLink>
              ) : null}
            </div>
            {round.did ? <span className="text-sm text-muted-foreground">{round.did}</span> : null}
          </div>
          <Replies
            round={round}
            editable={round.state === 'READY'}
            onReplyLeftOut={presses.onReplyLeftOut}
            onReplyText={presses.onReplyText}
          />
        </Section>
      ) : null}
      {checks ? (
        <Section title="Checks">
          <ChecksLine checks={checks} />
        </Section>
      ) : null}
      {round.since.length ? (
        <Section title="Since it was sent">
          <AsksNothing asks={round.since} onAsks={presses.onAsks} />
        </Section>
      ) : null}
      {open ? (
        asking && presses.onMarkNotNeeded ? (
          <WhyNotNeeded
            round={round.n}
            onPick={(reason) => {
              setAsking(false);
              presses.onMarkNotNeeded?.(round.n, reason);
            }}
            onKeep={() => setAsking(false)}
          />
        ) : (
          <RoundActions round={round} starts={startsRounds(page)} onAsk={() => setAsking(true)} {...presses} />
        )
      ) : null}
    </li>
  );
}
