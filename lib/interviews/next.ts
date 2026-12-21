import type { Route } from 'next';

import type {
  InterviewItemMineFieldsFragment,
  InterviewNextFieldsFragment,
  InterviewPlanMineFieldsFragment,
} from './graphql/mine.generated';
import {
  interviewCompanyPath,
  interviewPlanPath,
  interviewProjectPath,
  interviewRoundPath,
  isInterviewPartKey,
  isProjectKey,
} from './paths';
import {
  boxNextHrefOf,
  boxNextOf,
  countWordsOf,
  itemsMineOf,
  lessonItemsMineOf,
  planLessonHrefOf,
  roundLessonsOf,
  roundMineOf,
  roundSizeWordsOf,
  shortDayOf,
} from './plan';
import type { InterviewItem, InterviewPlanPage, InterviewRound } from './plan-page';
import { hereOf, type RoundLineMark, roundLineOf } from './round-line';
import { WORKSPACE_PATHS } from '@/lib/workspace/paths';

/*
 * The connecting screen, after one part of a plan: one column with the same parts in every case. What was done (a
 * part, a round, the plan); where the person stands, as the rounds on one line; the next thing with its one action;
 * the way back to the plan. Every point of the line opens a small panel with that round's parts, each of which can
 * be started now. Pure: the screen and its specs read the same answers.
 */

/** What was done, as the screen's head says it. `where`: the round the person is in, said on a wide screen only. */
export type NextHead = { kind: 'part' | 'round' | 'plan'; title: string; lead: string | null; where: string | null };

/** The next thing and its one action: a part of lessons, the next round, or the end of the plan. */
export type NextThing =
  | {
      kind: 'lessons';
      title: string;
      sub: string | null;
      label: string;
      href: Route;
      note: string | null;
      /** A project is drawn with its own mark; absent for a part of lessons. */
      project?: true;
    }
  | { kind: 'round'; title: string; sub: string | null; label: string; href: Route }
  | {
      kind: 'finished';
      main: { label: string; href: Route };
      other: { label: string; href: Route };
      note: string;
    };

/** One part of a round as its panel lists it: its name, how far the person is, and where it opens. */
export type PanelPart = {
  key: string;
  name: string;
  words: string | null;
  done: boolean;
  href: Route;
  /** A project is drawn with its own mark; absent for a part of lessons. */
  project?: true;
};

/** A round's panel, opened from its point on the line: the round, how far the person is, its parts, its place in the plan. */
export type RoundPanel = {
  number: number;
  title: string;
  aside: string | null;
  parts: PanelPart[];
  open: Route;
};

/** A round as the phone's list of rounds shows it. */
export type PhoneRound = { number: number; title: string; words: string | null; here: boolean; open: Route };

/** The strip over the screen: the round of the part just done, its parts as squares, done or not, and the words. */
export type NextStrip = {
  round: InterviewRound | null;
  parts: boolean[];
  words: { number: number | null; tail: string };
  /**
   * The part just done, as the phone's strip names it ("Northwind interview / Graphs"), with its lessons ("11 of 11
   * learned"); null when the plan holds no such part.
   */
  part: { name: string; words: { number: number | null; tail: string } } | null;
};

/** Everything the connecting screen draws. */
export type NextScreen = {
  head: NextHead;
  strip: NextStrip;
  marks: RoundLineMark[];
  panels: RoundPanel[];
  /** The one line under the points on a phone: "Round 3 of 5", then the round's name. */
  caption: { lead: string; title: string | null };
  phone: PhoneRound[];
  next: NextThing | null;
  back: Route;
};

/** The words under a finished plan, the same as its box says. */
export const NEXT_FINISHED_NOTE =
  'A finished plan is preparation, not a promise. Your interview plans are not publicly visible.';

/** The round that holds a part, by the part's key; null when no round does. */
export const roundOfPart = (plan: Pick<InterviewPlanPage, 'rounds'>, key: string): InterviewRound | null =>
  plan.rounds.find((round) => round.items.some((item) => item.key === key)) ?? null;

/** "Round 3 of 5", "Round 2", as the line's caption and the head say a round. */
const roundOfWords = (number: number, count: number) => (count > 0 ? `Round ${number} of ${count}` : `Round ${number}`);

/** The head: what was done, how much, and where the person is now. */
function headOf(
  plan: InterviewPlanPage,
  next: InterviewNextFieldsFragment,
  round: InterviewRound | null,
  after: string,
): NextHead {
  const { done, mine } = next;
  // After a project the head says it is built: a project holds no lessons.
  const project = done.kind === 'part' && isProjectKey(after);
  const learned = project ? null : countWordsOf(done.lessons, 'lesson learned', 'lessons learned');
  if (done.kind === 'plan' || mine.state === 'finished') {
    const rounds = countWordsOf(plan.roundCount, 'round', 'rounds');
    const since = shortDayOf(mine.startedAt);
    const told = [learned, since ? `since ${since}` : null].filter(Boolean).join(', ');
    return {
      kind: 'plan',
      title: `Your ${plan.company.name} interview plan`,
      lead: rounds || told ? `${[rounds, told].filter(Boolean).join(': ')}.` : null,
      where: null,
    };
  }
  if (done.kind === 'round') {
    return {
      kind: 'round',
      title: round ? `Round ${round.number}: ${round.title}` : done.name,
      lead: learned ? `${learned.charAt(0).toUpperCase()}${learned.slice(1)} in this round.` : null,
      where: null,
    };
  }
  const here = hereOf(mine);
  const hereRound = here === null ? null : plan.rounds.find((one) => one.number === here);
  return {
    kind: 'part',
    title: done.name,
    lead: project
      ? done.lessons > 0
        ? 'Built.'
        : null
      : learned
        ? `${learned.charAt(0).toUpperCase()}${learned.slice(1)}.`
        : null,
    where: hereRound ? `You are in round ${hereRound.number} of ${plan.roundCount}, ${hereRound.title}.` : null,
  };
}

/** The next thing: the next part's lessons, the next round when a round was just done, or the end of the plan. */
function nextThingOf(plan: InterviewPlanPage, next: InterviewNextFieldsFragment): NextThing | null {
  const { done, mine } = next;
  if (done.kind === 'plan' || mine.state === 'finished') {
    return {
      kind: 'finished',
      main: { label: 'Fix a real issue', href: WORKSPACE_PATHS.contribute },
      other: { label: 'See other plans', href: interviewCompanyPath(plan.company.slug) },
      note: NEXT_FINISHED_NOTE,
    };
  }
  const box = boxNextOf(plan, mine);
  if (!box) return null;
  const href = boxNextHrefOf(plan, box);
  // A project comes next: it opens on its page in Build.
  if (box.item.type === 'project') {
    const { name } = box.item.project;
    const steps = countWordsOf(box.item.steps, 'step', 'steps');
    if (done.kind === 'round') {
      const size = roundSizeWordsOf(box.round);
      return {
        kind: 'round',
        title: `Round ${box.round.number}: ${box.round.title}`,
        sub: [size ? `${size}.` : null, `It starts with ${name}, a project.`].filter(Boolean).join(' '),
        label: `Start round ${box.round.number}`,
        href,
      };
    }
    return {
      kind: 'lessons',
      title: name,
      sub: steps ? `A project of ${steps}, with your agent` : 'A project, with your agent',
      label: 'Open the project',
      href,
      note: null,
      project: true,
    };
  }
  const lessons = countWordsOf(box.lessons, 'lesson', 'lessons');
  if (done.kind === 'round') {
    const size = roundSizeWordsOf(box.round);
    const starts = `It starts with ${box.item.group.name}${lessons ? `, ${lessons}` : ''}.`;
    return {
      kind: 'round',
      title: `Round ${box.round.number}: ${box.round.title}`,
      sub: [size ? `${size}.` : null, starts].filter(Boolean).join(' '),
      label: `Start round ${box.round.number}`,
      href,
    };
  }
  return {
    kind: 'lessons',
    title: box.item.group.name,
    sub: lessons ? `${lessons} from ${box.item.course.name}` : `From ${box.item.course.name}`,
    label: `${box.started ? 'Continue' : 'Start'} ${box.item.group.name}`,
    href,
    note: box.started ? null : 'It opens the first lesson at once.',
  };
}

/** How far the person is in a part: "8 learned" once done, "3 of 8 learned" started, "8 lessons" to come. */
function partWordsOf(lessons: number, own: InterviewItemMineFieldsFragment | undefined): string | null {
  if (own && own.of > 0 && own.done >= own.of) return `${own.of} learned`;
  if (own && own.done > 0) return `${own.done} of ${own.of} learned`;
  return countWordsOf(lessons, 'lesson', 'lessons');
}

/** The lessons of a round the person learned, and of all; a project holds no lessons. */
function roundCountsOf(mine: InterviewPlanMineFieldsFragment, number: number): { done: number; of: number } {
  const items = lessonItemsMineOf(roundMineOf(mine, number)?.items ?? []);
  return {
    done: items.reduce((sum, item) => sum + item.done, 0),
    of: items.reduce((sum, item) => sum + item.of, 0),
  };
}

/** A round's panel: what was done in a finished round, the parts of any other, each of which can be started. */
function panelOf(plan: InterviewPlanPage, mine: InterviewPlanMineFieldsFragment, round: InterviewRound): RoundPanel {
  const owns = itemsMineOf(mine);
  const state = roundMineOf(mine, round.number)?.state;
  const counts = roundCountsOf(mine, round.number);
  let aside: string | null = null;
  if (state === 'done') aside = 'done';
  else if (round.items.length && counts.done > 0) aside = `${counts.done} of ${counts.of} lessons learned`;
  else aside = countWordsOf(roundLessonsOf(round), 'lesson', 'lessons') ?? projectsWordsOf(round);
  const parts = round.items.flatMap((item): PanelPart[] => {
    const own = owns.get(item.key);
    if (item.type === 'project') {
      const built = !!own && own.of > 0 && own.done >= own.of;
      return [
        {
          key: item.key,
          name: item.project.name,
          words: built ? 'built' : countWordsOf(item.steps, 'step', 'steps'),
          done: built,
          href: interviewProjectPath(item.project.slug),
          project: true,
        },
      ];
    }
    const done = !!own && own.of > 0 && own.done >= own.of;
    return [
      {
        key: item.key,
        name: item.group.name,
        words: partWordsOf(item.lessons, own),
        done,
        href: planLessonHrefOf(plan, (!done && own?.next) || item.first),
      },
    ];
  });
  return {
    number: round.number,
    title: round.title,
    aside,
    parts,
    open: interviewRoundPath(plan.company.slug, plan.slug, round.number),
  };
}

/** A round's projects, counted, for a round that holds no lessons: "a project", "2 projects"; null with none. */
function projectsWordsOf(round: Pick<InterviewRound, 'items'>): string | null {
  const projects = round.items.filter((item) => item.type === 'project').length;
  return projects === 1 ? 'a project' : countWordsOf(projects, 'project', 'projects');
}

/** A round on the phone's list: "6 learned" once done, "you are here", "8 of 16 learned" started, "8 lessons" to come. */
function phoneRoundOf(
  plan: InterviewPlanPage,
  mine: InterviewPlanMineFieldsFragment,
  round: InterviewRound,
): PhoneRound {
  const here = hereOf(mine) === round.number;
  const state = roundMineOf(mine, round.number)?.state;
  const counts = roundCountsOf(mine, round.number);
  let words: string | null = null;
  if (!round.items.length) words = null;
  else if (state === 'done') words = countWordsOf(counts.done, 'learned', 'learned') ?? 'done';
  else if (here) words = 'you are here';
  else if (counts.done > 0) words = `${counts.done} of ${counts.of} learned`;
  else words = countWordsOf(roundLessonsOf(round), 'lesson', 'lessons') ?? projectsWordsOf(round);
  return {
    number: round.number,
    title: round.title,
    words,
    here,
    open: interviewRoundPath(plan.company.slug, plan.slug, round.number),
  };
}

/** The strip's words for a round's parts: "3 of 4 parts done", "4 parts" with none done (never a zero). */
function stripWordsOf(parts: readonly boolean[]): NextStrip['words'] {
  const done = parts.filter(Boolean).length;
  const noun = parts.length === 1 ? 'part' : 'parts';
  return done > 0
    ? { number: done, tail: ` of ${parts.length} ${noun} done` }
    : { number: null, tail: `${parts.length} ${noun}` };
}

/** The phone strip's words for the part just done: "11 of 11 learned", "11 lessons" with none learned (never a zero). */
function stripPartWordsOf(item: InterviewItem, own: InterviewItemMineFieldsFragment | undefined): NextStrip['words'] {
  // A project is built or not, with its size in steps.
  if (item.type === 'project') {
    const built = !!own && own.of > 0 && own.done >= own.of;
    return { number: null, tail: built ? 'built' : (countWordsOf(item.steps, 'step', 'steps') ?? '') };
  }
  const of = own && own.of > 0 ? own.of : item.type === 'lessons' ? item.lessons : 0;
  const done = own ? Math.min(own.done, of) : 0;
  if (done > 0) return { number: done, tail: ` of ${of} learned` };
  return { number: null, tail: countWordsOf(of, 'lesson', 'lessons') ?? '' };
}

/** The part just done, by its key, as the phone's strip names it. */
function stripPartOf(
  round: InterviewRound | undefined,
  after: string,
  owns: ReadonlyMap<string, InterviewItemMineFieldsFragment>,
): NextStrip['part'] {
  const item = round?.items.find((one) => one.key === after);
  if (!item) return null;
  const name = item.type === 'lessons' ? item.group.name : item.project.name;
  return { name, words: stripPartWordsOf(item, owns.get(item.key)) };
}

/**
 * The connecting screen for the person, after the part `after` (its key): `next` is their read. The round of that
 * part names the strip; with no round holding it, the round the person is in, else the first.
 */
export function nextScreenOf(plan: InterviewPlanPage, next: InterviewNextFieldsFragment, after: string): NextScreen {
  const { mine } = next;
  const here = hereOf(mine);
  const round =
    roundOfPart(plan, after) ??
    (next.done.kind === 'round' ? plan.rounds.find((one) => one.title === next.done.name) : undefined) ??
    plan.rounds.find((one) => one.number === here) ??
    plan.rounds[0];
  const owns = itemsMineOf(mine);
  const parts = (round?.items ?? []).map((item) => {
    const own = owns.get(item.key);
    return !!own && own.of > 0 && own.done >= own.of;
  });
  const hereRound = here === null ? null : plan.rounds.find((one) => one.number === here);
  return {
    head: headOf(plan, next, round ?? null, after),
    strip: { round: round ?? null, parts, words: stripWordsOf(parts), part: stripPartOf(round, after, owns) },
    marks: roundLineOf(plan.rounds, mine, { after: false }),
    panels: plan.rounds.map((one) => panelOf(plan, mine, one)),
    caption: hereRound
      ? { lead: roundOfWords(hereRound.number, plan.roundCount), title: hereRound.title }
      : {
          lead: mine.state === 'finished' ? 'Every round done' : 'The rounds',
          title: null,
        },
    phone: plan.rounds.map((one) => phoneRoundOf(plan, mine, one)),
    next: nextThingOf(plan, next),
    back: interviewPlanPath(plan.company.slug, plan.slug),
  };
}

/** The part the address names (`?after=<course>/<group>`); null without one, or not of a part's shape. */
export function afterOfAddress(search: string): string | null {
  const after = new URLSearchParams(search).get('after');
  return isInterviewPartKey(after) ? after : null;
}
