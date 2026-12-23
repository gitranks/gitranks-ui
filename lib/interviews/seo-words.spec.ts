import { describe, expect, it } from 'vitest';

import { northwindPage, tallgrassPage } from './__fixtures__/companies';
import { northwindSeniorPlan, tallgrassSrePlan } from './__fixtures__/plans';
import {
  companyDescriptionOf,
  companyTitleOf,
  homeTitleOf,
  planDescriptionOf,
  planInterviewWordsOf,
  planTitleOf,
  RESULT_DESCRIPTION_MAX,
} from './seo-words';
import { RESULT_TITLE_MAX, resultTitleOf } from '@/lib/seo/result-title';

const SENIOR = northwindSeniorPlan;
const named = (company: string, name: string, position = 'Software engineer', levels: string[] = []) => ({
  ...SENIOR,
  company: { ...SENIOR.company, name: company },
  name,
  position: { ...SENIOR.position, name: position },
  levels,
});

describe('a page called by what people search for', () => {
  it.each([
    ['Senior software engineer', 'Software engineer', 'Northwind senior software engineer interview'],
    ['Software engineer', 'Software engineer', 'Northwind software engineer interview'],
    [
      'Software engineer, mid level and senior',
      'Software engineer',
      'Northwind mid level and senior software engineer interview',
    ],
    ['Software engineer, India', 'Software engineer, India', 'Northwind software engineer interview, India'],
    [
      'Senior software engineer, India',
      'Software engineer, India',
      'Northwind senior software engineer interview, India',
    ],
    ['iOS engineer', 'iOS engineer', 'Northwind iOS engineer interview'],
  ])('a plan named "%s" of the position "%s" is "%s"', (name, position, words) => {
    expect(planInterviewWordsOf(named('Northwind', name, position))).toBe(words);
  });

  it('says the rounds and their topics as far as a results page shows them whole', () => {
    expect(planTitleOf(named('Amazon', 'Data engineer', 'Data engineer'))).toBe(
      'Amazon data engineer interview: 5 rounds and topics',
    );
    expect(planTitleOf(SENIOR)).toBe('Northwind senior software engineer interview: 5 rounds');
    const long = named('Waymo', 'Machine learning engineer, mid level, senior and staff', 'Machine learning engineer', [
      'mid',
      'senior',
      'staff',
    ]);
    expect(planTitleOf(long)).toBe('Waymo mid to staff machine learning engineer interview');
    // A level left out of the middle keeps its whole words: a range would name it.
    expect(planTitleOf({ ...long, levels: ['mid', 'staff'] })).toBe(
      'Waymo mid level, senior and staff machine learning engineer interview',
    );
  });

  it('speaks of no topics when no round has something to prepare, and counts no single round', () => {
    const bare = {
      ...named('Amazon', 'Data engineer', 'Data engineer'),
      rounds: SENIOR.rounds.map((round) => ({ ...round, items: [] })),
    };
    expect(planTitleOf(bare)).toBe('Amazon data engineer interview: 5 rounds');
    expect(planTitleOf({ ...bare, roundCount: 1 })).toBe('Amazon data engineer interview');
    expect(planDescriptionOf(bare)).not.toContain('lessons');
  });

  it('keeps the capital of a name that starts a round title, and only of a name', () => {
    const said = (...titles: string[]) =>
      planDescriptionOf({ ...SENIOR, rounds: titles.map((title) => ({ ...SENIOR.rounds[0], title })) });
    expect(said('HackerRank coding assessment', 'Karat interview')).toContain(
      'The rounds: HackerRank coding assessment and Karat interview.',
    );
    expect(said('Bar Raiser interview', 'Coding interview')).toContain('Bar Raiser interview and coding interview.');
    expect(said('Online HackerRank assessment', 'Hiring manager')).toContain(
      'online HackerRank assessment and hiring manager.',
    );
  });

  it('names a company by its interview process, by role when it has more than one', () => {
    expect(companyTitleOf(northwindPage)).toBe('Northwind interview process: rounds by role');
    expect(companyTitleOf(tallgrassPage)).toBe('Tallgrass interview process: rounds');
  });

  it('counts the companies with a software engineer plan, and none when there is no more than one', () => {
    const card = (name: string) => ({
      ...({} as never as import('./graphql/public.generated').InterviewCompanyCardFieldsFragment),
      plans: [{ ...northwindPage.positions[0].plans[0], position: { ...SENIOR.position, name } }],
    });
    const companies = [card('Software engineer'), card('Software engineer, India'), card('Data engineer')];
    expect(homeTitleOf({ companies })).toBe('Software engineer interview process at 2 companies');
    expect(homeTitleOf({ companies: companies.slice(2) })).toBe('Software engineer interview process by company');
  });

  it('adds the site only where both are shown whole', () => {
    expect(resultTitleOf('Northwind interview process: rounds')).toBe('Northwind interview process: rounds');
    expect(resultTitleOf('x'.repeat(50))).toEqual({ absolute: 'x'.repeat(50) });
  });
});

describe('a description', () => {
  it('ends with the notice and is never cut', () => {
    for (const words of [
      planDescriptionOf(SENIOR),
      planDescriptionOf(tallgrassSrePlan),
      companyDescriptionOf(northwindPage),
      companyDescriptionOf(tallgrassPage),
    ]) {
      expect(words.length).toBeLessThanOrEqual(RESULT_DESCRIPTION_MAX);
      expect(words).toMatch(/Not an official (Northwind|Tallgrass) page\.$/);
      expect(words).not.toMatch(/…|\b0 /);
    }
    expect(planTitleOf(SENIOR).length).toBeLessThanOrEqual(RESULT_TITLE_MAX);
  });

  it('counts the jobs of a company whose two job names are too long to stand together', () => {
    const [first, second] = northwindPage.positions;
    const long = (one: typeof first, name: string) => ({ ...one, position: { ...one.position, name } });
    const positions = [
      long(first, 'Software engineer, technology graduates in the United States'),
      long(second, 'Machine learning engineer, research and applied science'),
    ];
    expect(companyDescriptionOf({ ...northwindPage, positions, sources: [] })).toBe(
      'Northwind interview process: the rounds for 2 jobs, and what each checks. Not an official Northwind page.',
    );
  });

  it('says a plan by its line, and a company by its line, when there is nothing to name', () => {
    expect(planDescriptionOf({ ...SENIOR, rounds: [], sources: [] })).toBe(
      'The rounds a senior software engineer goes through at Northwind, and what to learn for each. Not an official Northwind page.',
    );
    expect(companyDescriptionOf({ ...northwindPage, positions: [], sources: [] })).toBe(
      'How Northwind interviews engineers, and a plan to prepare for each position. Not an official Northwind page.',
    );
  });
});
