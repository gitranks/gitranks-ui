import type { Route } from 'next';

import { addedLevelNamesOf, levelsBesideOf, unsaidLevelsOf } from './company';
import type { InterviewItemMineFieldsFragment, InterviewPlanMineFieldsFragment } from './graphql/mine.generated';
import type {
  InterviewFactFieldsFragment,
  InterviewPlanCardFieldsFragment,
  InterviewSourceFieldsFragment,
} from './graphql/public.generated';
import { interviewLessonPath, interviewPlanPath, interviewProjectPath, isProjectKey } from './paths';
import type { InterviewItem, InterviewPlanPage, InterviewRound } from './plan-page';
import { hereOf } from './round-line';
import { dayWordsOf, processFactWordsOf } from './sources';
import type { InterviewAi, InterviewThinReason } from '@/types/generated/graphql';

/*
 * A plan's page, as the approved designs draw it: the words of its facts, the size each round is drawn at, and the
 * state of the box "what to do now". Pure: the page and its specs read the same answers.
 */

/* The words of a plan's facts. */

/** A range as the research writes it, `"2-3"` or `"45"`: its two ends, the same number twice for one value. */
function rangeOf(value: string | null | undefined): [number, number] | null {
  // The content writes a count from zero as "Up to 1" (never with a zero): the same as "0-1".
  const upTo = value ? /^\s*up to\s+(\d+)\s*$/i.exec(value) : null;
  if (upTo) return [0, Number(upTo[1])];
  const match = value ? /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(value) : null;
  if (!match) return null;
  const low = Number(match[1]);
  const high = match[2] === undefined ? low : Number(match[2]);
  return high >= low ? [low, high] : null;
}

/** "1 round", "2 or 3 rounds", "1 to 3 rounds", and "Up to 1 round" for a count from zero (never a zero). */
export function roundCountWordsOf(count: string | null | undefined): string | null {
  const range = rangeOf(count);
  if (!range) return null;
  const [low, high] = range;
  const noun = high === 1 ? 'round' : 'rounds';
  if (high === 0) return null;
  if (low === 0) return `Up to ${high} ${noun}`;
  if (low === high) return `${low} ${noun}`;
  return `${low} ${high === low + 1 ? 'or' : 'to'} ${high} ${noun}`;
}

/** "45 minutes", "45 to 60 minutes", with "each" when there may be more than one round. */
export function minutesWordsOf(minutes: string | null | undefined, count: string | null | undefined): string | null {
  const range = rangeOf(minutes);
  if (!range || range[1] === 0) return null;
  const [low, high] = range;
  const each = (rangeOf(count)?.[1] ?? 1) > 1 ? ' each' : '';
  return `${low === high || low === 0 ? high : `${low} to ${high}`} minutes${each}`;
}

/** How many and how long, on one line: "2 or 3 rounds, 45 to 60 minutes each"; null when the sources say neither. */
export function roundSizeWordsOf(round: Pick<InterviewRound, 'count' | 'minutes'>): string | null {
  const parts = [roundCountWordsOf(round.count), minutesWordsOf(round.minutes, round.count)].filter(Boolean);
  if (!parts.length) return null;
  const line = parts.join(', ');
  return line.charAt(0).toUpperCase() + line.slice(1);
}

/** The rule on help from AI in a round, in words. */
const AI_WORDS: Record<InterviewAi, string> = {
  banned: 'Not allowed.',
  allowed: 'Allowed.',
  expected: 'Expected: you work with AI help in this round.',
};

export const aiWordsOf = (ai: InterviewAi | null | undefined): string | null => (ai ? (AI_WORDS[ai] ?? null) : null);

/** A count with its noun: "1 lesson", "65 lessons"; null for none, so a zero is never drawn. */
export function countWordsOf(count: number, one: string, many: string): string | null {
  return count > 0 ? `${count} ${count === 1 ? one : many}` : null;
}

/**
 * A plan's levels under its name: "All levels", "Level N3", "Levels N2 and N3"; where the plan's name does not say its
 * level, our words and then the company's names ("Mid level and senior · N2 and N3"). Null with neither.
 */
export function levelWordsOf(
  plan: Pick<InterviewPlanCardFieldsFragment, 'allLevels' | 'levels' | 'levelNames' | 'name' | 'position'>,
): string | null {
  const names = addedLevelNamesOf(plan);
  if (!names || plan.allLevels || unsaidLevelsOf(plan)) return levelsBesideOf(plan);
  return `${plan.levelNames.filter((name) => name.trim()).length === 1 ? 'Level' : 'Levels'} ${names}`;
}

/** Names joined as a sentence says them: "A", "A and B", "A, B and C". */
export function andList(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** "65 lessons", "65 lessons and 3 projects"; null with neither. */
export function planLessonsWordsOf(plan: Pick<InterviewPlanCardFieldsFragment, 'lessons' | 'projects'>): string | null {
  const parts = [countWordsOf(plan.lessons, 'lesson', 'lessons'), countWordsOf(plan.projects, 'project', 'projects')];
  const words = parts.filter((part): part is string => !!part);
  return words.length ? words.join(' and ') : null;
}

/** How long the whole process takes, as the head says it: "4 to 8 weeks from the first call to the offer". */
export const timelineWordsOf = (timeline: InterviewFactFieldsFragment | null | undefined): string | null =>
  timeline?.value?.trim() ? `${timeline.value.trim()} from the first call to the offer` : null;

/** The facts under a plan's name: its level, its rounds, its lessons, and how long it takes. */
export function planFactsOf(plan: InterviewPlanPage): string[] {
  return [
    levelWordsOf(plan),
    plan.roundCount > 0 ? `${plan.roundCount} ${plan.roundCount === 1 ? 'round' : 'rounds'} to prepare` : null,
    planLessonsWordsOf(plan),
    timelineWordsOf(plan.timeline),
  ].filter((fact): fact is string => !!fact);
}

/** The line at a plan's top when its rounds rest on one candidate's report alone, as the API judges it today. */
export const oneCandidateWordsOf = (plan: Pick<InterviewPlanPage, 'oneCandidate'>): string | null =>
  plan.oneCandidate ? "This plan rests on one candidate's report." : null;

/**
 * What a round says that only the company tells of: its basis is the company's own pages and it names no candidate's
 * report. Such a round is not thin: the company's word stands. Null for every other round.
 */
export function companyOnlyWordsOf(
  round: Pick<InterviewRound, 'basis' | 'sources' | 'thin'>,
  sources: readonly Pick<InterviewSourceFieldsFragment, 'id' | 'kind'>[],
  company: string,
): string | null {
  if (round.basis !== 'official' || round.thin) return null;
  const reported = sources.some((source) => source.kind === 'candidate_report' && round.sources.includes(source.id));
  return reported ? null : `${company}'s own guide, no candidate report yet.`;
}

/** The notice under a plan's facts: not an official page, the day of the last check, and "All levels" explained. */
export function planNoticeOf(plan: InterviewPlanPage): string {
  const checked = dayWordsOf(plan.checkedAt);
  return [
    `Not an official ${plan.company.name} page.`,
    checked ? `Built from public sources, last checked ${checked}.` : 'Built from public sources.',
    plan.allLevels ? 'Sources do not tell the levels apart.' : null,
  ]
    .filter(Boolean)
    .join(' ');
}

/** "5 rounds · 65 lessons", the box's words on its right. */
export function planSizeWordsOf(
  plan: Pick<InterviewPlanCardFieldsFragment, 'roundCount' | 'lessons' | 'projects'>,
): string {
  return [
    countWordsOf(plan.roundCount, 'round', 'rounds'),
    countWordsOf(plan.lessons, 'lesson', 'lessons'),
    countWordsOf(plan.projects, 'project', 'projects'),
  ]
    .filter(Boolean)
    .join(' · ');
}

/** A fact as one line: its value and its note, each a sentence. */
export function factTextOf(fact: Pick<InterviewFactFieldsFragment, 'value' | 'note'> & { key?: string }): string {
  const process = fact.key ? processFactWordsOf({ key: fact.key, value: fact.value, note: fact.note }) : null;
  if (process) return process;
  return [fact.value, fact.note]
    .map((part) => part?.trim() ?? '')
    .filter(Boolean)
    .map((part) => (/[.!?]$/.test(part) ? part : `${part}.`))
    .join(' ');
}

/** What a source is, counted, as the line on a thin round says it. */
const KIND_COUNT_WORDS: Record<InterviewSourceFieldsFragment['kind'], [string, string]> = {
  official: ['page of the company', 'pages of the company'],
  handbook: ['handbook', 'handbooks'],
  candidate_report: ['report', 'reports'],
  guide: ['guide', 'guides'],
  news: ['news story', 'news stories'],
  listing: ['job listing', 'job listings'],
};

const NUMBER_WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const numberWordOf = (count: number) => NUMBER_WORDS[count] ?? String(count);

/** The line of a round made thin by its sources' dates, by the reason the API gives. */
export const THIN_REASON_WORDS: Record<InterviewThinReason, string> = {
  aged: 'Thin: the reports on this round are more than two years old.',
  one_site: 'Thin: only one site has recent reports on this round.',
};

/**
 * The line of a round that rests on fewer sources than a fact needs. When its sources' dates made it thin, the reason
 * ("Thin: the reports on this round are more than two years old."); otherwise written from its own sources: "Thin:
 * this round rests on one guide and one report." With no source it says so plainly.
 */
export function thinWordsOf(
  round: Pick<InterviewRound, 'sources'> & { thinReason?: InterviewThinReason | null },
  sources: readonly InterviewSourceFieldsFragment[],
): string {
  // A reason this page does not know falls back to the line written from the sources.
  const reason =
    round.thinReason && Object.hasOwn(THIN_REASON_WORDS, round.thinReason)
      ? THIN_REASON_WORDS[round.thinReason]
      : undefined;
  if (reason) return reason;
  const byId = new Map(sources.map((source) => [source.id, source]));
  const counts = new Map<InterviewSourceFieldsFragment['kind'], number>();
  for (const id of new Set(round.sources)) {
    const kind = byId.get(id)?.kind;
    if (kind) counts.set(kind, (counts.get(kind) ?? 0) + 1);
  }
  const parts = [...counts].map(([kind, count]) => {
    const [one, many] = KIND_COUNT_WORDS[kind] ?? ['source', 'sources'];
    return `${numberWordOf(count)} ${count === 1 ? one : many}`;
  });
  return parts.length ? `Thin: this round rests on ${andList(parts)}.` : 'Thin: this round rests on few sources.';
}

/* Where the person stands. */

/** An item's lessons for the person, by the item's key. */
export const itemsMineOf = (
  mine: Pick<InterviewPlanMineFieldsFragment, 'rounds'> | null,
): Map<string, InterviewItemMineFieldsFragment> =>
  new Map((mine?.rounds ?? []).flatMap((round) => round.items.map((item) => [item.key, item] as const)));

/** The person's round by its number. */
export const roundMineOf = (mine: Pick<InterviewPlanMineFieldsFragment, 'rounds'> | null, number: number) =>
  mine?.rounds.find((round) => round.number === number) ?? null;

/** The person's items of lessons, a project's left out: a project is built, not learned, and holds no lessons. */
export const lessonItemsMineOf = <T extends Pick<InterviewItemMineFieldsFragment, 'key'>>(items: readonly T[]): T[] =>
  items.filter((item) => !isProjectKey(item.key));

/** How many lessons the person learned of a plan, or of some of its rounds. */
export function lessonsLearnedOf(
  mine: Pick<InterviewPlanMineFieldsFragment, 'rounds'> | null,
  numbers?: readonly number[],
): number {
  return (mine?.rounds ?? [])
    .filter((round) => !numbers || numbers.includes(round.number))
    .reduce((sum, round) => sum + lessonItemsMineOf(round.items).reduce((items, item) => items + item.done, 0), 0);
}

/** How many lessons a round's items hold. */
export const roundLessonsOf = (round: Pick<InterviewRound, 'items'>): number =>
  round.items.reduce((sum, item) => sum + (item.type === 'lessons' ? item.lessons : 0), 0);

/**
 * The size a round is drawn at: `facts`, a round with no item of its own (it never opens); `row`, a finished round in
 * one row; `open`, the round "You are here" points to, with a row for each item; `closed`, a round to come in two
 * lines that open in place.
 */
export type RoundSize = 'facts' | 'row' | 'open' | 'closed';

export function roundSizeOf(
  round: Pick<InterviewRound, 'number' | 'items'>,
  mine: Pick<InterviewPlanMineFieldsFragment, 'rounds' | 'state' | 'here'> | null,
): RoundSize {
  if (!round.items.length) return 'facts';
  if (roundMineOf(mine, round.number)?.state === 'done') return 'row';
  if (hereOf(mine) === round.number) return 'open';
  return 'closed';
}

/** What an item's row says on its right, for the person. */
export type ItemStanding =
  | { kind: 'to_come'; words: string | null }
  | { kind: 'started'; words: string }
  | { kind: 'done'; words: string | null };

export function itemStandingOf(item: InterviewItem, mine: InterviewItemMineFieldsFragment | undefined): ItemStanding {
  // A project is built or not: one of the person's builds of it is Built. Before that, its size in steps.
  if (item.type === 'project') {
    return mine && mine.of > 0 && mine.done >= mine.of
      ? { kind: 'done', words: 'built' }
      : { kind: 'to_come', words: countWordsOf(item.steps, 'step', 'steps') };
  }
  const lessons = item.lessons;
  if (mine && mine.of > 0 && mine.done >= mine.of) {
    return { kind: 'done', words: countWordsOf(mine.of, 'lesson learned', 'lessons learned') };
  }
  if (mine && mine.done > 0) return { kind: 'started', words: `${mine.done} of ${mine.of} learned` };
  return { kind: 'to_come', words: countWordsOf(lessons, 'lesson', 'lessons') };
}

/** An item's name first and its course second: "Graphs", "Algorithms and data structures". */
export function itemNamesOf(item: InterviewItem): { name: string; from: string } {
  return item.type === 'lessons'
    ? { name: item.group.name, from: item.course.name }
    : { name: item.project.name, from: 'a project, with your agent' };
}

/** The items a round lists on its closed card: "Learn: Graphs, Dynamic programming". */
export const learnLineOf = (round: Pick<InterviewRound, 'items'>): string =>
  round.items
    .filter((item) => item.type === 'lessons')
    .map((item) => itemNamesOf(item).name)
    .join(', ');

/** The projects a round lists on its closed card, after its lessons: "Project: Build a route finder". */
export const buildLineOf = (round: Pick<InterviewRound, 'items'>): string =>
  round.items
    .filter((item) => item.type === 'project')
    .map((item) => itemNamesOf(item).name)
    .join(', ');

/** A round's progress on its head, once started out of order: "8 of 16 lessons learned". */
export function roundProgressWordsOf(
  round: InterviewRound,
  mine: Pick<InterviewPlanMineFieldsFragment, 'rounds'> | null,
): string | null {
  const own = roundMineOf(mine, round.number);
  if (own?.state !== 'started') return null;
  const lessons = lessonItemsMineOf(own.items);
  const done = lessons.reduce((sum, item) => sum + item.done, 0);
  const of = lessons.reduce((sum, item) => sum + item.of, 0);
  return done > 0 && of > 0 ? `${done} of ${of} lessons learned` : null;
}

/** Whether the person went ahead of "You are here": a later round started or done. */
export function jumpedAheadOf(
  mine: Pick<InterviewPlanMineFieldsFragment, 'rounds' | 'state' | 'here'> | null,
): boolean {
  const here = hereOf(mine);
  return (
    here !== null &&
    !!mine?.rounds.some((round) => round.number > here && (round.state === 'done' || round.state === 'started'))
  );
}

/* The box "what to do now". */

/**
 * The next thing, as the box names it: the item, its round, its first lesson to open (none for a project), and whether
 * it was started.
 */
export type BoxNext = {
  round: InterviewRound;
  item: InterviewItem;
  lesson: string | null;
  started: boolean;
  lessons: number;
};

/** Where a lesson of the plan opens: inside the plan; the plan's page when the lesson is not known. */
export const planLessonHrefOf = (plan: Pick<InterviewPlanPage, 'company' | 'slug'>, lesson: string | null): Route =>
  lesson ? interviewLessonPath(lesson, plan.company.slug, plan.slug) : interviewPlanPath(plan.company.slug, plan.slug);

/** Where the next thing opens: its lesson inside the plan, or a project's page in Build. */
export const boxNextHrefOf = (plan: Pick<InterviewPlanPage, 'company' | 'slug'>, next: BoxNext): Route =>
  next.item.type === 'project'
    ? interviewProjectPath(next.item.project.slug)
    : planLessonHrefOf(plan, next.lesson ?? next.item.first);

/**
 * The box's state. `visitor`: no session (sign in to start). `start`: signed in, the plan not started or stopped
 * before (`learnedBefore`: the plan's lessons learned already). `progress`: in progress, with the next thing. `round`:
 * a round just finished (`done`), the next round to start. `finished`: every round done. `stopped`: right after
 * stopping, in place.
 */
export type PlanBox =
  | { kind: 'visitor' }
  | { kind: 'start'; learnedBefore: number }
  | {
      kind: 'progress';
      here: number;
      next: BoxNext | null;
      startedAt: string | null;
      learned: number;
      learnedBefore: number;
    }
  | { kind: 'round'; done: InterviewRound; here: number; next: BoxNext | null }
  | { kind: 'finished'; startedAt: string | null; finishedAt: string | null; learned: number; reviewDue: boolean }
  | { kind: 'stopped'; stoppedAt: string | null; learned: number };

/** The next thing the person's read names, looked up in the plan. */
export function boxNextOf(plan: InterviewPlanPage, mine: InterviewPlanMineFieldsFragment): BoxNext | null {
  if (!mine.next) return null;
  const round = plan.rounds.find((one) => one.key === mine.next?.round);
  const item = round?.items.find((one) => one.key === mine.next?.item);
  if (!round || !item) return null;
  const own = itemsMineOf(mine).get(item.key);
  if (item.type === 'project') return { round, item, lesson: null, started: false, lessons: 0 };
  return {
    round,
    item,
    lesson: mine.next.lesson ?? own?.next ?? item.first,
    started: (own?.done ?? 0) > 0,
    lessons: item.lessons,
  };
}

/**
 * The box for the person: `mine` is their read (none for a visitor, or when the read failed: then a session sees the
 * start box). `stoppedNow`: the person stopped the plan on this page a moment ago.
 */
export function planBoxOf(
  plan: InterviewPlanPage,
  mine: InterviewPlanMineFieldsFragment | null,
  { session, stoppedNow = false }: { session: boolean; stoppedNow?: boolean },
): PlanBox {
  if (!session) return { kind: 'visitor' };
  if (!mine) return { kind: 'start', learnedBefore: 0 };
  const learned = lessonsLearnedOf(mine);
  if (mine.state === 'stopped' && stoppedNow) return { kind: 'stopped', stoppedAt: mine.stoppedAt ?? null, learned };
  if (mine.state === 'finished') {
    return {
      kind: 'finished',
      startedAt: mine.startedAt ?? null,
      finishedAt: mine.finishedAt ?? null,
      learned,
      reviewDue: mine.reviewDue,
    };
  }
  if (mine.state !== 'in_progress' || mine.here == null) {
    return { kind: 'start', learnedBefore: mine.state === 'none' ? mine.learnedBefore : learned };
  }
  const next = boxNextOf(plan, mine);
  const done = mine.justDone == null ? null : plan.rounds.find((round) => round.number === mine.justDone);
  if (done) return { kind: 'round', done, here: mine.here, next };
  return {
    kind: 'progress',
    here: mine.here,
    next,
    startedAt: mine.startedAt ?? null,
    learned,
    learnedBefore: mine.learnedBefore,
  };
}

/** Each round as the box's marks: done, the round "You are here" points to, or ahead. */
export type BoxMark = 'done' | 'here' | 'ahead';

export function boxMarksOf(plan: InterviewPlanPage, mine: InterviewPlanMineFieldsFragment | null): BoxMark[] {
  return plan.rounds.map((round) => {
    const own = roundMineOf(mine, round.number);
    if (own?.state === 'done' || (mine?.state === 'finished' && round.items.length)) return 'done';
    if (hereOf(mine) === round.number) return 'here';
    return 'ahead';
  });
}

/* Days, as the box says them, in the browser's own time zone (or the one given). */

const dayKeyOf = (date: Date, zone?: string) =>
  new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: zone }).format(date);

/** "24 Nov"; null for a value that is not a time. */
export function shortDayOf(iso: string | null | undefined, zone?: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: zone }).format(date);
}

/** "started today", "started 24 Nov"; null with no day. */
export function startedWordsOf(iso: string | null, now: Date | null, zone?: string): string | null {
  const day = shortDayOf(iso, zone);
  if (!day || !iso) return null;
  return now && dayKeyOf(new Date(iso), zone) === dayKeyOf(now, zone) ? 'started today' : `started ${day}`;
}

/** Whether the plan was started on the day `now` falls on; never before `now` is known. */
export const startedTodayOf = (iso: string | null, now: Date | null, zone?: string): boolean =>
  !!now && !!iso && !Number.isNaN(new Date(iso).getTime()) && dayKeyOf(new Date(iso), zone) === dayKeyOf(now, zone);

/** "2 Nov to 26 Nov"; one day alone when both are the same, null with neither. */
export function daysWordsOf(from: string | null, to: string | null, zone?: string): string | null {
  const start = shortDayOf(from, zone);
  const end = shortDayOf(to, zone);
  if (start && end) return start === end ? end : `${start} to ${end}`;
  return end ?? start;
}

/** Why a person stops a plan, as the question lists them. */
export const STOP_REASON_WORDS = {
  only_looking: 'I was only looking',
  interview_over: 'My interview is over',
  another_plan: 'I chose another plan',
  does_not_fit: 'This plan does not fit me',
  something_else: 'Something else',
} as const;
