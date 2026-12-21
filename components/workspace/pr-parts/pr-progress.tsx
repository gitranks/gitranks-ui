'use client';

import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useState } from 'react';

import { cn } from '@/lib/utils';
import type { PullRequestProgress } from '@/lib/workspace/pull-request/pull-request-page.types';
import {
  elapsedLabel,
  progressAgoOf,
  progressCostOf,
  progressEventsOf,
  progressForOf,
  progressModelOf,
  progressStepOf,
  progressTimeNoteOf,
  spendShareOf,
} from '@/lib/workspace/pull-request/pull-request-progress';
import { useChanges } from '@/lib/workspace/shell/use-changes';

/** The clock: the page's time at first (as the server drew it), then the browser's, each second. */
function useTicking(now: Date): Date {
  const [at, setAt] = useState(now);
  useEffect(() => {
    setAt(new Date());
    const timer = setInterval(() => setAt(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return at;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-4 gap-y-0.5 sm:grid-cols-[7rem_1fr]">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="m-0 min-w-0 text-sm">{children}</dd>
    </div>
  );
}

/** A line with its amounts of money in the mono face. */
function Money({ text }: { text: string }) {
  return text.split(/(\$[\d.,]*\d)/).map((part, index) =>
    index % 2 ? (
      <span key={index} className="font-mono tabular-nums">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/**
 * The run under way, inside the box while an agent works: the bar of its steps with one line that names the step, then
 * what it is doing now, the time passed, a hosted run's cost against the limit, its model and plan, and what happened
 * so far. A row with nothing to say is left out; the rows keep their order.
 */
export function PullRequestProgressBlock({
  progress,
  now,
  round = false,
}: {
  progress: PullRequestProgress;
  now: Date;
  /** A round's run: it answers a review, so its steps are worded for that. */
  round?: boolean;
}) {
  const clock = useTicking(now);
  const router = useRouter();
  // A run's spend and step move without the fix itself moving: the page reads itself again for those too. A change of
  // the fix itself already has the page read again.
  useChanges(['ACTIVITY'], (changed) => {
    if (!changed.includes('ATTEMPTS')) router.refresh();
  });
  const step = progressStepOf(progress, { round });
  const cost = progressCostOf(progress);
  const share = spendShareOf(progress);
  const model = progressModelOf(progress);
  const note = progressTimeNoteOf(progress, clock);
  const events = progressEventsOf(progress, clock);
  return (
    <div className="flex flex-col gap-4 pt-1" data-progress={progress.step}>
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {step.of ? (
          <span className="flex items-center gap-1" aria-hidden="true">
            {progress.steps.map((each, index) => (
              <span
                key={each}
                className={cn(
                  'h-1.5 w-10 rounded-full sm:w-13',
                  index + 1 < step.at
                    ? 'bg-primary'
                    : index + 1 === step.at
                      ? 'bg-primary/45 motion-safe:animate-pulse'
                      : 'bg-muted',
                )}
              />
            ))}
          </span>
        ) : null}
        <span className="text-sm text-muted-foreground">{step.line}</span>
      </span>
      <dl className="m-0 flex flex-col gap-3 border-t pt-4">
        {progress.doing ? (
          <Row label="Doing now">
            <code className="block font-mono text-sm break-words" data-doing="">
              {progress.doing.text}
            </code>
            <span className="text-muted-foreground">for {progressForOf(progress.doing.at, clock)}</span>
          </Row>
        ) : null}
        <Row label="Time">
          <span className="font-mono tabular-nums" data-elapsed="">
            {elapsedLabel(progress.startedAt, clock)}
          </span>
          <span className="text-muted-foreground"> so far{note ? `, ${note}` : ''}</span>
        </Row>
        {cost ? (
          <Row label="Cost">
            <span data-cost="">
              <Money text={cost.main} />
            </span>
            {share !== null ? (
              <span
                className="mt-1.5 block h-1.5 w-full max-w-64 overflow-hidden rounded-full bg-muted"
                role="img"
                aria-label={`${Math.round(share * 100)}% of the limit spent`}
              >
                <span className="block h-full rounded-full bg-primary" style={{ width: `${share * 100}%` }} />
              </span>
            ) : null}
            {cost.detail ? (
              <span className="mt-1 block text-muted-foreground">
                <Money text={cost.detail} />
              </span>
            ) : null}
          </Row>
        ) : null}
        {model ? <Row label="Model">{model}</Row> : null}
        {progress.lastCallAt ? (
          <Row label="Last call">Your agent last called GitRanks {progressAgoOf(progress.lastCallAt, clock)}</Row>
        ) : null}
        {progress.plan ? (
          <Row label="Its plan">
            <span className="block max-w-[72ch] text-pretty">{progress.plan}</span>
          </Row>
        ) : null}
        {events.length ? (
          <Row label="So far">
            <ol className="m-0 flex list-none flex-col gap-1 p-0">
              {events.map((event) => (
                <li key={event.key}>
                  {event.text} <span className="text-muted-foreground">· {event.ago}</span>
                </li>
              ))}
            </ol>
          </Row>
        ) : null}
      </dl>
    </div>
  );
}
