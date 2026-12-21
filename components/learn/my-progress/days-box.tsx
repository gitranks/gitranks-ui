import Link from 'next/link';

import { Box, Figure } from './progress-frame';
import {
  CALENDAR_WEEKS,
  CALENDAR_WEEKS_PHONE,
  type Calendar,
  type DayLevel,
  type DaysLine,
  dayDoneOf,
  dayLabelOf,
  daysLineWords,
  dayTitleOf,
  type LearnDay,
  myProgressPath,
} from '@/lib/learn/my-progress';
import { cn } from '@/lib/utils';

/** A square's shade, from none to the most: the positive colour in four steps. */
const LEVEL_CLASS: Record<DayLevel, string> = {
  0: 'bg-muted',
  1: 'bg-[color-mix(in_srgb,var(--positive)_28%,var(--card))]',
  2: 'bg-[color-mix(in_srgb,var(--positive)_52%,var(--card))]',
  3: 'bg-[color-mix(in_srgb,var(--positive)_76%,var(--card))]',
  4: 'bg-positive',
};

/** The weeks a phone leaves out: the oldest ones. */
const PHONE_HIDDEN_WEEKS = CALENDAR_WEEKS - CALENDAR_WEEKS_PHONE;

/** A square's size: 13 pixels on a phone, 17 from the first breakpoint. */
const CELL = 'size-[13px] rounded-[3px] sm:size-[17px]';

/**
 * The gold border of a day a fix of the person's was merged on, inside the square so nothing moves. It is not a star:
 * on a course's page the star marks a lesson with a merged fix.
 */
export const MERGED_FIX_RING = 'shadow-[inset_0_0_0_2px_var(--warning)]';

/**
 * A day with something done: a link to it in History, with a small card when pointed at or focused. Its label says the
 * day and what was done; the card says it again for the eye. A late week's card opens to the left, to stay in the box.
 */
function DaySquare({
  day,
  level,
  merged,
  today,
  late,
  pointed,
  className,
}: {
  day: LearnDay;
  level: DayLevel;
  /** A fix of the person's was merged that day: the gold border. */
  merged: boolean;
  today: string;
  late: boolean;
  /** The catalogue's "pointed at" state: the card drawn open. */
  pointed: boolean;
  className?: string;
}) {
  return (
    <Link
      href={myProgressPath({ view: 'history', day: day.day })}
      scroll={false}
      aria-label={dayLabelOf(day, today)}
      className={cn(
        'group/day relative block outline-offset-1',
        CELL,
        LEVEL_CLASS[level],
        merged && MERGED_FIX_RING,
        className,
      )}
      data-day={day.day}
      data-level={level}
      data-merged-fix={merged ? '' : undefined}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute bottom-[calc(100%+6px)] z-[2] w-56 flex-col gap-1.5 rounded-lg border bg-card p-3 text-left shadow-sm group-hover/day:flex group-focus-visible/day:flex',
          pointed ? 'flex' : 'hidden',
          late ? 'right-0' : 'left-0',
        )}
      >
        <span className="text-xs text-muted-foreground">{dayTitleOf(day.day, today)}</span>
        {/* A day active with no lesson and no review says so, never a bare date. */}
        {(dayDoneOf(day).length ? dayDoneOf(day) : [{ words: 'Active', merged: false }]).map((done) =>
          done.merged ? (
            <span key={done.words} className="flex items-center gap-1.5 text-sm text-foreground">
              <span className={cn('inline-block size-3 shrink-0 rounded-[3px] bg-muted', MERGED_FIX_RING)} />
              {done.words}
            </span>
          ) : (
            <span key={done.words} className="text-sm text-foreground">
              {done.words}
            </span>
          ),
        )}
        <span className="text-xs text-muted-foreground">Click to see this day in History</span>
      </span>
    </Link>
  );
}

const SHADES: DayLevel[] = [0, 1, 2, 3, 4];

/** The box "Days": a square for each day of the last 26 weeks (17 on a phone), and the line of days counted. */
export function DaysBoxView({
  calendar,
  line,
  today,
  pointed = null,
}: {
  calendar: Calendar;
  line: DaysLine;
  today: string;
  /** A day whose card is drawn open, as when pointed at: the catalogue's state only. */
  pointed?: string | null;
}) {
  const words = daysLineWords(line);
  return (
    <Box
      id="my-progress-days"
      title="Days"
      side={
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground" aria-hidden="true">
          <span>Less</span>
          {SHADES.map((level) => (
            <span key={level} className={cn('inline-block size-[11px] rounded-[3px]', LEVEL_CLASS[level])} />
          ))}
          <span>More</span>
        </span>
      }
    >
      <div className="flex gap-2 self-start text-muted-foreground">
        <div
          className="mt-[17px] grid grid-rows-[repeat(7,13px)] gap-y-[3px] sm:grid-rows-[repeat(7,17px)]"
          aria-hidden="true"
        >
          {['Mon', '', 'Wed', '', 'Fri', '', ''].map((name, index) => (
            <span key={index} className="text-[11px] leading-[13px] sm:leading-[17px]">
              {name}
            </span>
          ))}
        </div>
        <div className="flex flex-col gap-[3px]">
          <div className="flex h-[14px] gap-[3px]" aria-hidden="true">
            {calendar.months.map((month, week) => (
              <span
                key={week}
                className={cn(
                  'w-[13px] shrink-0 overflow-visible text-[11px] leading-[14px] whitespace-nowrap sm:w-[17px]',
                  week < PHONE_HIDDEN_WEEKS && 'max-sm:hidden',
                )}
              >
                {month}
              </span>
            ))}
          </div>
          {/* biome-ignore lint/a11y/useSemanticElements: a group of links, not of form fields: a fieldset is a form's. */}
          <div
            role="group"
            className="grid auto-cols-min grid-flow-col grid-rows-[repeat(7,13px)] gap-[3px] sm:grid-rows-[repeat(7,17px)]"
            aria-label="The days you were active"
            data-calendar=""
          >
            {calendar.weeks.flatMap((week, index) =>
              week.map((cell) => {
                const phone = index < PHONE_HIDDEN_WEEKS ? 'max-sm:hidden' : undefined;
                return cell.done ? (
                  <DaySquare
                    key={cell.day}
                    day={cell.done}
                    level={cell.level}
                    merged={cell.merged}
                    today={today}
                    late={index >= CALENDAR_WEEKS - 8}
                    pointed={cell.day === pointed}
                    className={phone}
                  />
                ) : (
                  <span
                    key={cell.day}
                    aria-hidden="true"
                    className={cn('block', CELL, LEVEL_CLASS[0], phone)}
                    data-day={cell.day}
                    data-level={0}
                  />
                );
              }),
            )}
          </div>
        </div>
      </div>
      <p className="m-0 mt-auto text-sm text-muted-foreground" data-days-line={line.kind}>
        {typeof words === 'string' ? (
          words
        ) : (
          <>
            {words.before}
            <Figure count={line.kind === 'days' ? line.count : 0} />
            {words.after}
          </>
        )}
      </p>
    </Box>
  );
}
