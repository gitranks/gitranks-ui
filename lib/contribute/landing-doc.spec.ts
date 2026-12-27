import { describe, expect, it } from 'vitest';

import { LANDING_QUESTIONS } from './faq';
import type { AgentPageStatsFieldsFragment } from './graphql/agent-page.generated';
import {
  LANDING_BAND_TEXT,
  LANDING_DEFAULTS,
  LANDING_HERO,
  LANDING_HOSTED,
  LANDING_INSTALL,
  LANDING_STEPS,
  landingStepLabelOf,
} from './landing-copy';
import { contributeLandingDocOf } from './landing-doc';
import { PLUGIN_TOOLS } from '@/lib/workspace/mcp/plugin-tools';

const STATS: AgentPageStatsFieldsFragment = {
  readyIssues: 2792,
  repos: 1291,
  languages: [],
  checkedAt: '2026-11-24T12:05:55Z',
};

describe('/contribute.md', () => {
  const doc = contributeLandingDocOf(STATS);

  it("says what Contribute is in the landing's own words, with the day's numbers", () => {
    expect(doc).toMatch(/^# GitRanks Contribute\n\n> Fix real open-source issues with the AI you already pay for\n/);
    expect(doc).toContain(
      'We find issues maintainers want solved and match them to what you know. Your own agent makes the fix on your computer and opens the pull request from your GitHub account, after you say yes.',
    );
    expect(doc).toContain(LANDING_HERO.terms);
    expect(doc).toContain('2,792 issues ready in 1,291 repositories, checked at 12:05 UTC.');
  });

  it('leads with the plugin per tool, the hosted agent after it', () => {
    const install = doc.indexOf(`## ${LANDING_INSTALL.title}`);
    const hosted = doc.indexOf(`## ${LANDING_HOSTED.title}`);
    expect(install).toBeGreaterThan(-1);
    expect(install).toBeLessThan(hosted);
    for (const { name, lines, link } of PLUGIN_TOOLS) {
      expect(doc.slice(install, hosted)).toContain(`### ${name}\n`);
      for (const line of lines?.split('\n') ?? [link?.href])
        expect(doc.slice(install, hosted)).toContain(`   ${line}\n`);
    }
    expect(doc).toContain('Another tool: https://gitranks.com/contribute/mcp\n');
    for (const { label, value } of LANDING_HOSTED.facts) expect(doc).toContain(`- ${label}: ${value}\n`);
    expect(doc).toContain('- Set up the hosted agent: https://gitranks.com/contribute/start/agent/key\n');
  });

  it('lists the four steps in order, named like the stages of a pull request', () => {
    const steps = doc
      .slice(doc.indexOf('## From an issue to a merged pull request'))
      .split('\n')
      .filter((line) => /^\d\. /.test(line));
    expect(steps.map((line) => line.slice(0, line.indexOf(':')))).toEqual([
      '1. An issue worth your time (we pick)',
      '2. Your agent writes the change (fix)',
      '3. You say yes (approve)',
      '4. Maintainers answer (review)',
    ]);
    expect(steps).toHaveLength(4);
  });

  it("labels the page's steps by number and stage", () => {
    expect(LANDING_STEPS.map(({ who }, index) => landingStepLabelOf(index, who))).toEqual([
      '01 · we pick',
      '02 · fix',
      '03 · approve',
      '04 · review',
    ]);
  });

  it('lists the six defaults', () => {
    expect(doc).toContain('## Everything is set for you, and all of it is yours to change');
    expect(LANDING_DEFAULTS).toHaveLength(6);
    for (const { title, text } of LANDING_DEFAULTS) expect(doc).toContain(`- ${title}: ${text}\n`);
    expect(doc).toContain('Narrow by language or repo whenever you like.');
  });

  it('says what it promises maintainers, with the footer quoted', () => {
    expect(doc).toContain(`## Honest with maintainers\n\n${LANDING_BAND_TEXT}\n`);
    expect(doc).toContain(
      [
        '> Found with GitRanks Contribute. Written with Claude Code and opened by @mira-dev from their own account.',
        '>',
        '> Something off, or would you rather not get these? https://gitranks.com/contribute/maintainers',
      ].join('\n'),
    );
    expect(doc).toContain('For maintainers: https://gitranks.com/contribute/maintainers');
  });

  it("answers the landing's own questions, with the link to Learn", () => {
    expect(doc).toContain('## Questions');
    for (const { question, answer } of LANDING_QUESTIONS) expect(doc).toContain(`### ${question}\n\n${answer}\n`);
    expect(doc).toContain('### How is it different from GitRanks Learn?');
    expect(doc).toContain('GitRanks Learn: https://gitranks.com/learn\n');
    expect(doc).not.toContain('Is it fair to maintainers?');
  });

  it('points an agent at the page for AI agents, and leaves the live proof out', () => {
    expect(doc).toContain(
      'An AI agent connects over MCP: everything it needs is on the page for AI agents, https://gitranks.com/contribute/agents.md',
    );
    expect(doc).toContain('- For AI agents: https://gitranks.com/contribute/agents.md\n');
    expect(doc).not.toContain('Merged through GitRanks');
  });

  it("lists Learn first under More, as the page's foot does", () => {
    const more = doc.slice(doc.indexOf('## More')).split('\n');
    expect(more.filter((line) => line.startsWith('- '))[0]).toBe('- GitRanks Learn: https://gitranks.com/learn');
  });

  it('leaves the numbers out when they are not there or cannot be drawn', () => {
    expect(contributeLandingDocOf(null)).not.toContain('issues ready in');
    const broken = contributeLandingDocOf({ readyIssues: null } as unknown as AgentPageStatsFieldsFragment);
    expect(broken).not.toContain('issues ready in');
    expect(broken).toContain('## From an issue to a merged pull request');
  });
});
