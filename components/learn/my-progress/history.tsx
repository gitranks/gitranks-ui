import Link from 'next/link';
import type { Ref } from 'react';

import { Figure } from './progress-frame';
import { Button } from '@/components/ui/button';
import type { LearnLessonLinkFieldsFragment } from '@/lib/learn/graphql/lesson-page.generated';
import { learnLessonPath } from '@/lib/learn/learn-links';
import {
  dayTitleOf,
  type HistoryEntry,
  historyDayId,
  historyEntriesOf,
  type LearnDay,
  myProgressPath,
} from '@/lib/learn/my-progress';
import { dayWalkthroughHrefOf, myFixPagePath } from '@/lib/learn/my-progress-fixes';
import { cn } from '@/lib/utils';

/** Lessons as links, " · " between them. */
function LessonLinks({ links }: { links: readonly LearnLessonLinkFieldsFragment[] }) {
  return (
    <span className="text-sm text-muted-foreground">
      {links.map((link, index) => (
        <span key={link.slug}>
          {index > 0 ? ' · ' : null}
          <Link href={learnLessonPath(link.slug)} className="font-medium text-foreground hover:underline">
            {link.title}
          </Link>
        </span>
      ))}
    </span>
  );
}

/** What a line of a day says: what was done, then the lessons or the fix it names. */
function HistoryWords({ entry }: { entry: HistoryEntry }) {
  if (entry.kind === 'fix') {
    const { fix } = entry;
    return (
      <>
        <span className="text-sm text-foreground">
          <Link href={myFixPagePath(fix)} className="font-semibold text-link hover:underline">
            {fix.title}
          </Link>{' '}
          was merged
        </span>
        {fix.lesson ? (
          <span className="text-sm text-muted-foreground">
            <Link href={learnLessonPath(fix.lesson.slug)} className="font-medium text-foreground hover:underline">
              {fix.lesson.title}
            </Link>{' '}
            is Mastered now.
          </span>
        ) : null}
      </>
    );
  }
  if (entry.kind === 'walkthrough') {
    const { walkthrough } = entry;
    return (
      <>
        <span className="text-sm text-foreground">
          Passed the walkthrough of {walkthrough.mine ? 'your fix ' : null}
          <Link href={dayWalkthroughHrefOf(walkthrough)} className="font-semibold text-link hover:underline">
            {walkthrough.title}
          </Link>
        </span>
        <span className="text-sm text-muted-foreground">
          {walkthrough.mine ? `${walkthrough.repo}.` : `${walkthrough.repo}, a fix by ${walkthrough.fixer}.`}
        </span>
      </>
    );
  }
  return (
    <>
      <span className="text-sm text-foreground">
        {entry.kind === 'review' ? 'Repeated' : 'Learned'} <Figure count={entry.count} /> {entry.words}
      </span>
      {entry.links.length ? <LessonLinks links={entry.links} /> : null}
    </>
  );
}

/** One line of a day: its label on the left, a dot on the day's thread (filled for a merged fix), and its words. */
function HistoryLine({ entry, last }: { entry: HistoryEntry; last: boolean }) {
  return (
    <li
      className="grid grid-cols-[5rem_1rem_minmax(0,1fr)] gap-x-3 sm:grid-cols-[6rem_1rem_minmax(0,1fr)]"
      data-entry={entry.kind}
    >
      <span className="pt-[3px] text-right text-xs font-medium text-muted-foreground">{entry.label}</span>
      <span className="relative flex justify-center" aria-hidden="true">
        {!last ? <span className="absolute top-2.5 bottom-0 w-0.5 bg-border" /> : null}
        <span
          className={cn(
            'relative mt-1 size-3 rounded-full border-2',
            entry.kind === 'fix' ? 'border-primary bg-primary' : 'border-muted-foreground bg-background',
          )}
        />
      </span>
      <span className={cn('flex min-w-0 flex-col gap-0.5', !last && 'pb-[18px]')}>
        <HistoryWords entry={entry} />
      </span>
    </li>
  );
}

/** One day of History: its date, then its lines. Its id is what a square of "Days" links to. */
export function HistoryDay({
  day,
  today,
  titleRef,
}: {
  day: LearnDay;
  today: string;
  /** The day's title, which takes the focus when it is the day a square opened, or the first of a page added. */
  titleRef?: Ref<HTMLHeadingElement>;
}) {
  const entries = historyEntriesOf(day);
  if (!entries.length) return null;
  return (
    <section className="flex scroll-mt-24 flex-col gap-3" id={historyDayId(day.day)} data-history-day={day.day}>
      <h3 ref={titleRef} tabIndex={-1} className="m-0 text-sm font-semibold text-foreground outline-none">
        {dayTitleOf(day.day, today)}
      </h3>
      <ol className="m-0 flex list-none flex-col p-0">
        {entries.map((entry, index) => (
          <HistoryLine key={entry.key} entry={entry} last={index === entries.length - 1} />
        ))}
      </ol>
    </section>
  );
}

/** What History's list ends with: a way to earlier days, the wait for them, or a page of them that did not come. */
export type HistoryMore = 'more' | 'loading' | 'failed' | 'end';

/**
 * History: one group a day, newest first, in one box; "Show earlier days" adds the next twenty in place. Opened at a day
 * (a square of "Days"), the newer days are one link away.
 */
export function HistoryList({
  days,
  today,
  more,
  from = null,
  onMore,
  dayRef,
}: {
  days: readonly LearnDay[];
  today: string;
  more: HistoryMore;
  /** The day History was opened at, if any. */
  from?: string | null;
  onMore: () => void;
  /** The ref of the day that takes the focus, by its date. */
  dayRef?: { day: string; ref: Ref<HTMLHeadingElement> } | null;
}) {
  return (
    <div className="flex flex-col gap-6 rounded-xl border bg-card p-5" data-history="">
      {from ? (
        <Link
          href={myProgressPath({ view: 'history' })}
          scroll={false}
          className="self-start text-sm font-semibold text-link hover:underline"
        >
          Show the newest days
        </Link>
      ) : null}
      {!days.length && more === 'end' ? (
        <p className="m-0 text-sm text-muted-foreground" data-history-none="">
          The days you are active show here.
        </p>
      ) : null}
      {days.map((day) => (
        <HistoryDay key={day.day} day={day} today={today} titleRef={dayRef?.day === day.day ? dayRef.ref : undefined} />
      ))}
      <div role="status" className="flex flex-wrap items-center gap-3 empty:hidden">
        {more === 'failed' ? <p className="m-0 text-sm text-muted-foreground">The earlier days did not load.</p> : null}
        {more === 'more' || more === 'loading' || more === 'failed' ? (
          <Button
            type="button"
            variant="outline"
            className="max-sm:min-h-11"
            onClick={onMore}
            disabled={more === 'loading'}
            aria-busy={more === 'loading' || undefined}
            data-history-more={more}
          >
            {more === 'failed' ? 'Try again' : more === 'loading' ? 'Loading earlier days…' : 'Show earlier days'}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/** History while its first page is on its way: the box at its size, nothing in it yet. */
export function HistoryPending() {
  return (
    <div className="flex min-h-64 flex-col gap-6 rounded-xl border bg-card p-5" aria-busy="true" data-history="pending">
      <span className="sr-only" role="status">
        Loading your days…
      </span>
    </div>
  );
}

/** History's first page did not come: a line, and the way to ask again. */
export function HistoryFailed({ onReload }: { onReload: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border bg-card p-5" data-history="failed">
      <p className="m-0 text-sm text-muted-foreground" role="status">
        Your days did not load. Nothing is lost; try again in a minute.
      </p>
      <Button type="button" variant="outline" className="max-sm:min-h-11" onClick={onReload}>
        Try again
      </Button>
    </div>
  );
}
