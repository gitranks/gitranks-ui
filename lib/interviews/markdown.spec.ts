import { describe, expect, it } from 'vitest';

import { interviewsHome, northwindPage, tallgrassPage } from './__fixtures__/companies';
import { northwindSeniorPlan, northwindWithRepeatedRound, tallgrassSrePlan } from './__fixtures__/plans';
import {
  interviewCompanyMarkdownOf,
  interviewPlanMarkdownOf,
  interviewsAboutMarkdownOf,
  interviewsHomeMarkdownOf,
} from './markdown';
import { SITE_URL as SITE } from '@/lib/seo/site';

/** The long dash (U+2014) and the en dash (U+2013). */
const DASHES = new RegExp(`[${String.fromCharCode(0x2014, 0x2013)}]`);

/** The copy rules every copy keeps: no long dash, never a count of nothing, nothing of a person (the copy check reads every word). */
function expectCopyRules(text: string) {
  expect(text).not.toMatch(DASHES);
  expect(text).not.toMatch(/\b0 (plan|round|lesson|source|position|course)s?\b/);
  expect(text).not.toMatch(/Your plan|You are here|in progress/i);
  expect(text.endsWith('\n')).toBe(true);
  expect(text).not.toMatch(/\n{3}/);
}

/** The headings of a copy, in order. */
const headingsOf = (text: string) => text.split('\n').filter((line) => /^#{1,3} /.test(line));

describe("Interviews home's copy", () => {
  it('says what a plan is and where the facts come from, then each company with its plans, each linked to its copy', () => {
    const text = interviewsHomeMarkdownOf(interviewsHome);
    expect(headingsOf(text)).toEqual(['# Software engineer interview process by company', '## Companies']);
    expect(text).toContain(`The page: ${SITE}/interviews\n`);
    expect(text).toContain(`How it works: ${SITE}/interviews/about.md\n`);
    expect(text).toContain(`This list as JSON: ${SITE}/interviews.json\n`);
    expect(text).toContain('These are not official pages of the companies.');
    expect(text).toContain(`- [Northwind](${SITE}/interviews/northwind.md): 7 plans\n`);
    expect(text).toContain(
      `  - [Senior software engineer, N3](${SITE}/interviews/northwind/senior-software-engineer.md): 5 rounds · 65 lessons\n`,
    );
    expect(text).toContain(`- [Tallgrass](${SITE}/interviews/tallgrass.md): 1 plan\n`);
    expect(text).toContain(
      `  - [Site reliability engineer, all levels](${SITE}/interviews/tallgrass/site-reliability-engineer.md)`,
    );
    expect(text.indexOf('Northwind')).toBeLessThan(text.indexOf('Tallgrass'));
    expectCopyRules(text);
  });

  it('says the day a company or a plan last changed, where it is known', () => {
    const text = interviewsHomeMarkdownOf(interviewsHome, {
      '/interviews/northwind': '2026-12-20T08:00:00.000Z',
      '/interviews/northwind/senior-software-engineer': '2026-12-21T09:30:00.000Z',
    });
    expect(text).toContain(`- [Northwind](${SITE}/interviews/northwind.md): 7 plans · changed 2026-12-20\n`);
    expect(text).toContain('5 rounds · 65 lessons · changed 2026-12-21\n');
    expect(text.match(/changed/g)).toHaveLength(2);
  });

  it('keeps its words alone when no company could be read', () => {
    const text = interviewsHomeMarkdownOf({ companies: [] });
    expect(headingsOf(text)).toEqual(['# Software engineer interview process by company']);
    expect(text).toContain('not official pages');
    expectCopyRules(text);
  });
});

describe("How it works' copy", () => {
  it('holds the page: the steps, where the facts come from, what is kept, the questions', () => {
    const text = interviewsAboutMarkdownOf();
    expect(headingsOf(text).slice(0, 5)).toEqual([
      '# How GitRanks Interviews works',
      '## Three steps',
      '## Where the facts come from',
      '## What we keep about you',
      '## Questions',
    ]);
    expect(text).toContain(`The page: ${SITE}/interviews/about\n`);
    expect(text).toContain('We do not copy interview questions.');
    expectCopyRules(text);
  });
});

describe("a company's copy", () => {
  it("follows the page's order, with the notice and the day of the last check on top", () => {
    const text = interviewCompanyMarkdownOf(northwindPage);
    expect(headingsOf(text)).toEqual([
      '# Northwind interview process',
      '## Plans',
      '### Software engineer',
      '### Site reliability engineer',
      '### Engineering manager',
      '## How Northwind hires',
      '## What Northwind looks for',
      "## Northwind's own pages",
      '## Northwind on GitRanks',
      '## Sources',
    ]);
    expect(text).toContain('7 plans · 3 positions · last checked 26 Nov 2026.\n');
    expect(text).toContain('Not an official Northwind page. Built from public sources.\n');
    expect(text).toContain(`All companies: ${SITE}/interviews.md`);
    expectCopyRules(text);
  });

  it('lists each plan linked to its copy, with "All levels", the company\'s own names or our words, and its size', () => {
    const text = interviewCompanyMarkdownOf(northwindPage);
    expect(text).toContain(
      `- [Senior software engineer](${SITE}/interviews/northwind/senior-software-engineer.md): N3 · 5 rounds · 65 lessons`,
    );
    expect(text).toContain(
      `- [Engineering manager](${SITE}/interviews/northwind/engineering-manager.md): Senior and staff · 4 rounds · 29 lessons`,
    );
    expect(interviewCompanyMarkdownOf(tallgrassPage)).toContain(
      `- [Site reliability engineer](${SITE}/interviews/tallgrass/site-reliability-engineer.md): All levels · 3 rounds · 16 lessons`,
    );
    expect(text).toContain('No plan for data engineer yet');
  });

  it('says who states each fact, and which numbered sources it rests on', () => {
    const text = interviewCompanyMarkdownOf(northwindPage);
    expect(text).toContain('- Help from AI: Northwind says any use ends the interview. Northwind states. Source: 2.');
    expect(text).toContain('Northwind and candidates. Sources: 1 and 4.');
    expect(text).toContain('- How long it takes: 4 to 8 weeks. From the first call to the offer. Candidates report.');
    expect(text).toContain(
      '1. [How we interview](https://careers.northwind.example/interviews) · careers.northwind.example',
    );
    expect(text).toContain("· A candidate's report · Mar 2026 · read through search results");
    expect(text).toContain('Sources disagree on 3 points, for example');
  });

  it('names its own course, its own pages, and its doors on GitRanks', () => {
    const text = interviewCompanyMarkdownOf(northwindPage);
    expect(text).toContain(
      `Northwind's own course: [Interviewing at Northwind](${SITE}/learn/courses/interviewing-at-northwind.md).`,
    );
    expect(text).toContain(
      '- [How we interview](https://careers.northwind.example/interviews) (careers.northwind.example · May 2026). What each round checks',
    );
    expect(text).toContain(`- [Courses for Northwind's interviews](${SITE}/learn/courses?q=Northwind): 4 courses`);
    expect(text).toContain(`- [Northwind's open-source projects](${SITE}/org/northwind-example)`);
  });

  it('names a source with no address with no link, in both lists', () => {
    const noAddress = <T extends { url: string }>(source: T): T => ({ ...source, url: '' });
    const text = interviewCompanyMarkdownOf({
      ...northwindPage,
      official: northwindPage.official.map(noAddress),
      sources: northwindPage.sources.map(noAddress),
    });
    expect(text).toContain('- How we interview (careers.northwind.example · May 2026). What each round checks');
    expect(text).toContain('1. How we interview · careers.northwind.example');
    expect(text).not.toContain(']()');
    expectCopyRules(text);
  });

  it('names a prep site after its site, and says once under the list what that means', () => {
    const text = interviewCompanyMarkdownOf({
      ...northwindPage,
      disagreements: null,
      sources: northwindPage.sources.map((source) => ({ ...source, prepSite: ['o1', 'r1', 'r2'].includes(source.id) })),
    });
    expect(text).toContain("· forum.example · prep site · A candidate's report · Sep 2026\n");
    expect(text).toContain(
      "· reports.example · prep site · A candidate's report · Mar 2026 · read through search results\n",
    );
    // The company's own page is never one.
    expect(text).toContain("· careers.northwind.example · Northwind's own page · May 2026\n");
    expect(text.match(/ · prep site · /g)).toHaveLength(2);
    expect(text).toContain(
      '· jobs.example · A job listing\n\nPrep site: this site sells interview preparation, so the reports it publishes may be chosen or edited to promote it.\n',
    );
    expect(text.match(/Prep site: /g)).toHaveLength(1);
    expectCopyRules(text);
  });

  it('writes the whole list of sources, word for word, with no prep site and with one', () => {
    const listOf = (tagged: string | null) => {
      const text = interviewCompanyMarkdownOf({
        ...tallgrassPage,
        disagreements: null,
        legalNotice: null,
        sources: tallgrassPage.sources.map((source) => (source.id === tagged ? { ...source, prepSite: true } : source)),
      });
      return text.slice(text.indexOf('## Sources'));
    };
    expect(listOf(null)).toBe(
      [
        '## Sources',
        '',
        "1. [Working at Tallgrass](https://careers.tallgrass.example/working-here) · careers.tallgrass.example · Tallgrass's own page · Apr 2025",
        "2. [Tallgrass SRE interview](https://forum.example/t/tallgrass-sre) · forum.example · A candidate's report · Jun 2026",
        '3. [Tallgrass interviews, in short](https://guides.example/tallgrass) · guides.example · A guide · Jan 2026 · read through search results',
        '',
      ].join('\n'),
    );
    expect(listOf('t2')).toBe(
      [
        '## Sources',
        '',
        "1. [Working at Tallgrass](https://careers.tallgrass.example/working-here) · careers.tallgrass.example · Tallgrass's own page · Apr 2025",
        "2. [Tallgrass SRE interview](https://forum.example/t/tallgrass-sre) · forum.example · prep site · A candidate's report · Jun 2026",
        '3. [Tallgrass interviews, in short](https://guides.example/tallgrass) · guides.example · A guide · Jan 2026 · read through search results',
        '',
        'Prep site: this site sells interview preparation, so the reports it publishes may be chosen or edited to promote it.',
        '',
      ].join('\n'),
    );
  });

  it('writes a false, a null and a missing value the same: no prep site', () => {
    const copyWith = (prepSite?: boolean | null) =>
      interviewCompanyMarkdownOf({
        ...northwindPage,
        sources: northwindPage.sources.map((source) => ({ ...source, prepSite })),
      });
    expect(copyWith()).not.toMatch(/prep site/i);
    expect(copyWith()).toContain('## Sources\n\nSources disagree on 3 points');
    expect(copyWith(null)).toBe(copyWith());
    expect(copyWith(false)).toBe(copyWith());
  });

  it('leaves out every section with nothing in it, heading included', () => {
    const text = interviewCompanyMarkdownOf(tallgrassPage);
    expect(headingsOf(text)).toEqual([
      '# Tallgrass interview process',
      '## Plans',
      '### Site reliability engineer',
      '## How Tallgrass hires',
      "## Tallgrass's own pages",
      '## Tallgrass on GitRanks',
      '## Sources',
    ]);
    expectCopyRules(text);
    const bare = interviewCompanyMarkdownOf({
      ...tallgrassPage,
      process: [],
      official: [],
      sources: [],
      courses: 0,
      githubOrg: null,
      disagreements: null,
    });
    expect(headingsOf(bare)).toEqual(['# Tallgrass interview process', '## Plans', '### Site reliability engineer']);
    expectCopyRules(bare);
  });

  it("ends with the company's legal notice, unless its line holds the words", () => {
    const notice = 'Tallgrass is a trademark of Tallgrass.';
    const timesIn = (text: string) => text.split(notice).length - 1;
    expect(interviewCompanyMarkdownOf({ ...tallgrassPage, legalNotice: notice }).endsWith(`\n\n${notice}\n`)).toBe(
      true,
    );
    expect(
      timesIn(interviewCompanyMarkdownOf({ ...tallgrassPage, line: `At Tallgrass. ${notice}`, legalNotice: notice })),
    ).toBe(1);
  });
});

describe("a plan's copy", () => {
  it('names a prep site among its sources, and says what that means before the other plans', () => {
    const text = interviewPlanMarkdownOf({
      ...northwindSeniorPlan,
      sources: northwindSeniorPlan.sources.map((source) => ({ ...source, prepSite: source.id === 'r1' })),
    });
    expect(text).toContain("· forum.example · prep site · A candidate's report · Sep 2026\n");
    expect(text).toMatch(
      /\n\nPrep site: this site sells interview preparation, [^\n]+\.\n\n## Other plans at Northwind\n/,
    );
    expect(interviewPlanMarkdownOf(northwindSeniorPlan)).not.toMatch(/prep site/i);
    expectCopyRules(text);
  });

  it('carries the note on the plan before its rounds, whose word it is, and the legal notice last', () => {
    const notice = 'Northwind is a trademark of Northwind.';
    const plain = interviewPlanMarkdownOf(northwindSeniorPlan);
    expect(plain).not.toMatch(/rests on one candidate|trademark/);
    expect(plain.match(/Northwind's own guide, no candidate report yet\./g)).toHaveLength(1);
    const text = interviewPlanMarkdownOf({
      ...northwindSeniorPlan,
      notes: 'These rounds come from reports in the United States.',
      oneCandidate: true,
      legalNotice: notice,
    });
    expect(text).toContain(
      '## The rounds\n\nThese rounds come from reports in the United States.\n\n### Round 1: Recruiter call\n',
    );
    expect(text).toContain("\nThis plan rests on one candidate's report.\nNot an official Northwind page.");
    expect(text.endsWith(`\n\n${notice}\n`)).toBe(true);
    expectCopyRules(text);
  });

  it("follows the page's order: what it is with the notice, the rounds, what comes after, sources, other plans", () => {
    const text = interviewPlanMarkdownOf(northwindSeniorPlan);
    expect(headingsOf(text)).toEqual([
      '# Northwind senior software engineer interview',
      '## The rounds',
      '### Round 1: Recruiter call',
      '### Round 2: Online assessment',
      '### Round 3: Coding interviews',
      '### Round 4: System design',
      '### Round 5: Values interview',
      '## After the interviews',
      '## Sources',
      '## Other plans at Northwind',
    ]);
    expect(text).toContain(
      'Level N3 · 5 rounds to prepare · 65 lessons · 4 to 8 weeks from the first call to the offer.',
    );
    expect(text).toContain('Not an official Northwind page. Built from public sources, last checked 26 Nov 2026.');
    expect(text).toContain(`Northwind: ${SITE}/interviews/northwind.md`);
    expectCopyRules(text);
  });

  it("writes each round's facts with who states them, and links what prepares for it to Learn's copies", () => {
    const text = interviewPlanMarkdownOf(northwindSeniorPlan);
    expect(text).toContain(
      [
        '### Round 3: Coding interviews',
        '',
        '2 or 3 rounds, 45 to 60 minutes each.',
        'What it checks: Whether you turn a problem into working code and explain your choices as you go.',
        'Where: A shared editor. The code does not run.',
        'AI help: Not allowed.',
        'Northwind and candidates. Sources: 1, 4, 5 and 6.',
        '',
        'To prepare:',
        `- [Graphs](${SITE}/learn/lessons/what-a-graph-is.md) · [Algorithms and data structures](${SITE}/learn/courses/algorithms.md) · 11 lessons`,
      ].join('\n'),
    );
    expect(text).toContain('Thin: this round rests on one guide.');
  });

  it('writes what happens after the interviews as facts, each with who states it', () => {
    const text = interviewPlanMarkdownOf(northwindSeniorPlan);
    expect(text).toContain(
      '- Hiring committee: 1 meeting. A group that did not interview you decides, and at which level. Northwind and candidates. Sources: 1 and 4.',
    );
    expect(text).toContain('- Offer: A call with the recruiter, then the offer in writing. Candidates report.');
    expect(text).not.toMatch(/- Hiring committee:.*Thin:/);
  });

  it("says why a round is thin when its sources' dates made it so", () => {
    const plan = {
      ...northwindSeniorPlan,
      rounds: northwindSeniorPlan.rounds.map((one) => (one.thin ? { ...one, thinReason: 'aged' as const } : one)),
    };
    const text = interviewPlanMarkdownOf(plan);
    expect(text).toContain('Thin: the reports on this round are more than two years old.');
    expect(text).not.toContain('Thin: this round rests on');
    const [committee, ...rest] = northwindSeniorPlan.after;
    const after = interviewPlanMarkdownOf({
      ...northwindSeniorPlan,
      after: [{ ...committee, thin: true, thinReason: 'one_site' }, ...rest],
    });
    expect(after).toMatch(/- Hiring committee: .* Thin: only one site has recent reports on this round\.\n/);
  });

  it('writes a fact of how the company hires after the interviews as its note alone', () => {
    const [committee, team, ...rest] = northwindSeniorPlan.after;
    const text = interviewPlanMarkdownOf({
      ...northwindSeniorPlan,
      after: [committee, { ...team, value: 'yes', note: 'One or two calls with teams that have an opening.' }, ...rest],
    });
    expect(text).toContain('- Team match: One or two calls with teams that have an opening. Candidates report.');
    expect(text).not.toMatch(/Team match: yes/i);
  });

  it('says a thin round after the interviews is thin, as a thin round says it', () => {
    const [committee, ...rest] = northwindSeniorPlan.after;
    const text = interviewPlanMarkdownOf({ ...northwindSeniorPlan, after: [{ ...committee, thin: true }, ...rest] });
    expect(text).toMatch(/- Hiring committee: .* Sources: 1 and 4\. Thin: this round rests on .+\.\n/);
  });

  it('draws a round with no item of its own as facts, a count from zero as "Up to", and nothing after when none', () => {
    const text = interviewPlanMarkdownOf(tallgrassSrePlan);
    expect(text).toContain(
      [
        '### Round 2: Take-home project',
        '',
        'Up to 1 round.',
        'What it checks: Whether you fix a small broken service and explain what you changed.',
        'Where: At home, in your own time, within a week.',
        'AI help: Allowed.',
        'Tallgrass and candidates. Sources: 1 and 2.',
        '',
        'This round has no lessons of its own yet.',
      ].join('\n'),
    );
    expect(headingsOf(text)).not.toContain('## After the interviews');
    expect(headingsOf(text)).not.toContain('## Other plans at Tallgrass');
    expect(text).toContain('Sources do not tell the levels apart.');
    expectCopyRules(text);
  });

  it('sends a later round of a kind with no item to the earlier round of that kind', () => {
    const text = interviewPlanMarkdownOf(northwindWithRepeatedRound);
    expect(text).toContain(
      [
        '### Round 6: Onsite coding interview',
        '',
        '1 round, 60 minutes.',
        'What it checks: Whether you solve a larger problem with an engineer of the team.',
        'Where: In the office, on a whiteboard.',
        'AI help: Not allowed.',
        'Candidates report. Sources: 4 and 5.',
        '',
        'Prepare with the lessons of round 3, Coding interviews.',
      ].join('\n'),
    );
    expect(text).not.toContain('no lessons of its own');
    expectCopyRules(text);
  });

  it('keeps a name that would break a link or start a heading on one line', () => {
    const text = interviewPlanMarkdownOf({
      ...northwindSeniorPlan,
      name: 'Senior [software]\nengineer',
      others: [{ ...northwindSeniorPlan.others[0], name: 'Entry ]level[' }],
    });
    expect(text.split('\n')[0]).toBe('# Northwind senior [software] engineer interview');
    expect(text).toContain('- [Entry level](');
  });
});
