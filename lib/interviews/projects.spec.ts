import { describe, expect, it } from 'vitest';

import { projectRow, seniorNextProject } from './__fixtures__/mine';
import { northwindWithProject, rateLimiter } from './__fixtures__/plans';
import { planBoxOf as homeBoxOf } from './home';
import { learnPlanRowOf } from './learn-course';
import { interviewPlanMarkdownOf } from './markdown';
import { progressLineOf } from './mine';
import { nextScreenOf } from './next';
import { isProjectKey, projectPathOfKey, rowNextPathOf } from './paths';
import {
  boxNextHrefOf,
  boxNextOf,
  buildLineOf,
  itemNamesOf,
  itemStandingOf,
  learnLineOf,
  lessonsLearnedOf,
  planBoxOf,
  roundProgressWordsOf,
} from './plan';

/*
 * A plan's project items: a Build project a round offers, built or not, which opens on its page in Build. A project
 * holds no lessons, so no count of lessons ever takes it in.
 */

const design = northwindWithProject.rounds[3];

describe("a project's key and page", () => {
  it('tells a project item by its key and opens its page in Build', () => {
    expect(isProjectKey('project/rate-limiter')).toBe(true);
    expect(isProjectKey('algorithms/graphs')).toBe(false);
    expect(projectPathOfKey('project/rate-limiter')).toBe('/build/rate-limiter');
    expect(projectPathOfKey('project/')).toBeNull();
    expect(projectPathOfKey('algorithms/graphs')).toBeNull();
  });

  it("opens a row's next thing: a project's page, a lesson inside the plan, or the plan", () => {
    expect(rowNextPathOf('northwind', 'senior', { item: 'project/rate-limiter', lesson: null })).toBe(
      '/build/rate-limiter',
    );
    expect(rowNextPathOf('northwind', 'senior', { item: 'algorithms/graphs', lesson: 'graphs-4' })).toBe(
      '/learn/lessons/graphs-4?plan=northwind/senior',
    );
    expect(rowNextPathOf('northwind', 'senior', null)).toBe('/interviews/northwind/senior');
  });
});

describe('a project in a round', () => {
  it('names itself first, then says it is a project with your agent', () => {
    expect(itemNamesOf(rateLimiter)).toEqual({ name: 'Build a rate limiter', from: 'a project, with your agent' });
  });

  it('says its steps until it is built, then that it is built', () => {
    expect(itemStandingOf(rateLimiter, undefined)).toEqual({ kind: 'to_come', words: '12 steps' });
    const own = { key: rateLimiter.key, done: 0, of: 1, next: null, lessons: [] };
    expect(itemStandingOf(rateLimiter, own)).toEqual({ kind: 'to_come', words: '12 steps' });
    expect(itemStandingOf(rateLimiter, { ...own, done: 1 })).toEqual({ kind: 'done', words: 'built' });
  });

  it("lists the round's lessons and its projects apart on its closed card", () => {
    expect(learnLineOf(design)).toBe('Scaling a service, Storing data');
    expect(buildLineOf(design)).toBe('Build a rate limiter');
  });

  it('never counts a project as a lesson', () => {
    const built = {
      ...seniorNextProject,
      rounds: seniorNextProject.rounds.map((round) =>
        round.number === 4
          ? {
              ...round,
              state: 'started' as const,
              items: round.items.map((item) => ({ ...item, done: item.of === 1 && item.lessons.length === 0 ? 1 : 0 })),
            }
          : round,
      ),
    };
    expect(lessonsLearnedOf(built, [4])).toBe(0);
    expect(roundProgressWordsOf(design, built)).toBeNull();
  });
});

describe('the box when a project comes next', () => {
  it('names the project and opens its page in Build', () => {
    const next = boxNextOf(northwindWithProject, seniorNextProject);
    expect(next?.item).toBe(design.items[0]);
    expect(next?.lesson).toBeNull();
    expect(next ? boxNextHrefOf(northwindWithProject, next) : null).toBe('/build/rate-limiter');
    const box = planBoxOf(northwindWithProject, seniorNextProject, { session: true });
    expect(box.kind).toBe('progress');
  });
});

describe('the connecting screen when a project comes next', () => {
  it('offers the project, opened on its page in Build', () => {
    const screen = nextScreenOf(
      northwindWithProject,
      { done: { kind: 'part', name: 'Thinking aloud', lessons: 5 }, mine: seniorNextProject },
      'interview-skills/thinking-aloud',
    );
    expect(screen.next).toEqual({
      kind: 'lessons',
      title: 'Build a rate limiter',
      sub: 'A project of 12 steps, with your agent',
      label: 'Open Build a rate limiter',
      href: '/build/rate-limiter',
      note: null,
      project: true,
    });
    const panel = screen.panels.find((one) => one.number === 4);
    expect(panel?.parts[0]).toEqual({
      key: 'project/rate-limiter',
      name: 'Build a rate limiter',
      words: '12 steps',
      done: false,
      href: '/build/rate-limiter',
      project: true,
    });
  });

  it('starts the next round with the project when a round was just done', () => {
    const screen = nextScreenOf(
      northwindWithProject,
      { done: { kind: 'round', name: 'Coding interviews', lessons: 28 }, mine: seniorNextProject },
      'interview-skills/thinking-aloud',
    );
    expect(screen.next).toMatchObject({ kind: 'round', label: 'Start round 4', href: '/build/rate-limiter' });
    expect(screen.next && 'sub' in screen.next ? screen.next.sub : '').toContain(
      'It starts with Build a rate limiter, a project.',
    );
  });

  it('says a project part is built, never a count of lessons', () => {
    const screen = nextScreenOf(
      northwindWithProject,
      { done: { kind: 'part', name: 'Build a rate limiter', lessons: 1 }, mine: seniorNextProject },
      'project/rate-limiter',
    );
    expect(screen.head.lead).toBe('Built.');
    expect(screen.strip.part).toEqual({ name: 'Build a rate limiter', words: { number: null, tail: '12 steps' } });
  });
});

describe('the plan rows when a project comes next', () => {
  it('name it as a project and open its page in Build', () => {
    expect(progressLineOf(projectRow)).toEqual(['Round 4 of 5', 'Next: Build a rate limiter, a project']);
    const home = homeBoxOf(projectRow);
    expect(home.next).toEqual({ name: 'Build a rate limiter', lessons: 'a project', href: '/build/rate-limiter' });
    const learn = learnPlanRowOf({ plans: [projectRow] });
    expect(learn?.next).toBe('Build a rate limiter, a project');
    expect(learn?.href).toBe('/build/rate-limiter');
  });
});

describe('a round that holds only a project, on the connecting screen', () => {
  const onlyProject = {
    ...northwindWithProject,
    rounds: northwindWithProject.rounds.map((one) => (one.number === 4 ? { ...one, items: [rateLimiter] } : one)),
  };
  it('says it holds a project, never a count of nothing', () => {
    const screen = nextScreenOf(
      onlyProject,
      { done: { kind: 'part', name: 'Thinking aloud', lessons: 5 }, mine: seniorNextProject },
      'interview-skills/thinking-aloud',
    );
    expect(screen.panels.find((one) => one.number === 4)?.aside).toBe('a project');
    expect(screen.phone.find((one) => one.number === 4)?.words).toBe('you are here');
  });
});

describe("a plan's Markdown copy with a project", () => {
  it('links the project to its page in Build, with its steps', () => {
    expect(interviewPlanMarkdownOf(northwindWithProject)).toMatch(
      /- \[Build a rate limiter\]\(\S*\/build\/rate-limiter\) · a project, with your agent · 12 steps\n/,
    );
  });
});
