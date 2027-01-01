import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/my/agent',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/lib/workspace/settings/key-settings.actions', () => ({}));
vi.mock('@/lib/workspace/mcp/mcp-oauth.actions', () => ({}));
vi.mock('@/lib/learn/issues.actions', () => ({ setLearnIssuesEmailAction: vi.fn() }));
vi.mock('@/lib/contribute/actions', () => ({}));
vi.mock('@/lib/workspace/issue/issue-actions', () => ({}));
vi.mock('@/lib/workspace/gate.data', () => ({}));
vi.mock('@/lib/auth/viewer', () => ({}));
vi.mock('@/lib/workspace/setup/setup.data', () => ({}));
vi.mock('@/lib/workspace/settings/settings.data', () => ({}));
vi.mock('@/lib/workspace/pull-request/attempt.data', () => ({}));
vi.mock('@/lib/workspace/overview.data', () => ({ loadContribute: vi.fn(), loadScheduleCounts: vi.fn() }));
vi.mock('@/lib/contribute/contribute.data', () => ({ loadIssues: vi.fn() }));
vi.mock('@/lib/learn/actions', () => ({}));
vi.mock('@/lib/build/settings.data', () => ({ loadBuildSettings: vi.fn(async () => null) }));
vi.mock('@/lib/learn/settings.data', () => ({}));
vi.mock('@/lib/newsletter/newsletter-row.data', () => ({ loadNewsletterRow: async () => null }));
vi.mock('@/lib/skills/skills.data', () => ({}));
vi.mock('@/lib/learn/settings.actions', () => ({}));
vi.mock('@/lib/learn/learn.data', () => ({}));

const { AgentScreen } = await import('./agent-screen');
const { LevelScreen } = await import('@/app/(workspace)/my/agent/components/agent-pages');
const { agentTabViews, mcpToken, NOW } = await import('@/lib/workspace/__fixtures__/contribute-views');
const { previewPageOf } = await import('@/lib/workspace/__fixtures__/runs');
const { activityOf, READY, runOf, WORKING } = await import('@/lib/workspace/__fixtures__/agent-runs');
const { levelSummaryOf } = await import('@/lib/workspace/settings/settings-summary');

import type { ComponentProps } from 'react';

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&#x27;', "'")
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ');

const render = (props: Partial<ComponentProps<typeof AgentScreen>> = {}) => {
  const html = renderToStaticMarkup(
    <AgentScreen view={agentTabViews.both} runs={previewPageOf()} now={NOW} {...props} />,
  );
  return { html, plain: text(html) };
};

const OWN_RUN = runOf({ attemptId: 'att_own', runner: 'MCP', nameWithOwner: 'tidewave/tide', number: 958 });

describe('Right now on the Agent tab', () => {
  it('is first under the notices while an agent works, above the runs and the setup', () => {
    const { html, plain } = render({ activity: activityOf(WORKING) });
    const order = ['data-agent-now', 'id="runs"', 'id="hosted-agent"', 'id="own-agent"'].map((mark) =>
      html.indexOf(mark),
    );
    expect(order.every((at) => at > -1)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(plain).toContain('Right now');
    expect(plain).toContain('acme/widgets');
    // The lane says which model works, at which level, and what the cycle has spent.
    const lanes = text(html.slice(html.indexOf('data-agent-now'), html.indexOf('id="runs"')));
    expect(lanes).toContain('Hosted agent Claude Sonnet 5.5, medium effort · You start each issue');
    expect(lanes).toContain('$63.40 of $200 this cycle');
  });

  it('is not on the page with no run at work: none at all, or one that waits for the user', () => {
    const waiting = runOf({ attemptId: 'att_waiting', phase: 'WAITING_FOR_YOU', active: false });
    for (const activity of [undefined, null, activityOf(), activityOf(READY), activityOf(waiting)]) {
      const { html, plain } = render({ activity });
      expect(html).not.toContain('data-agent-now');
      expect(plain).not.toContain('Right now');
      expect(html.indexOf('id="runs"')).toBeLessThan(html.indexOf('id="hosted-agent"'));
    }
  });

  it('stays for a run that just ended, with no lane: Just finished alone', () => {
    for (const phase of ['DONE', 'STOPPED'] as const) {
      const { html } = render({ activity: activityOf({ ...READY, attemptId: 'att_ended', phase }) });
      const lanes = text(html.slice(html.indexOf('data-agent-now'), html.indexOf('id="runs"')));
      expect(html).toContain('data-agent-now');
      expect(lanes).toContain('Just finished');
      expect(lanes).not.toContain('Hosted agent');
      expect(lanes).not.toContain('Your own agent');
    }
  });

  it('gives a lane only to the agent that has a run', () => {
    const hosted = render({ activity: activityOf(WORKING) }).html;
    const now = (html: string) => html.slice(html.indexOf('data-agent-now'), html.indexOf('id="runs"'));
    expect(text(now(hosted))).not.toContain('Your own agent');
    const own = render({ activity: activityOf(OWN_RUN) }).html;
    expect(text(now(own))).toContain('Your own agent');
    expect(text(now(own))).not.toContain('Hosted agent');
  });

  it('counts in the lane only the agents that reach Contribute, not one connected to GitRanks Build alone', () => {
    const contribute = mcpToken({ id: 'T_1', name: 'Codex', lastUsedAt: '2026-10-30T20:00:00.000Z' });
    const build = { ...mcpToken({ id: 'T_2', name: 'Cursor' }), kind: 'OAUTH' as const, audience: 'BUILD' as const };
    const view = {
      ...agentTabViews.both,
      ownAgent: { paths: { hosted: true, mcp: true }, tokens: [contribute, build] },
    };
    const { html } = render({ view, activity: activityOf(OWN_RUN) });
    const lane = text(html.slice(html.indexOf('data-agent-now'), html.indexOf('id="runs"')));
    expect(lane).toContain('Your own agent Codex');
    expect(lane).not.toContain('2 connected');
  });
});

describe('the connections of their own agent', () => {
  const tokens = [
    mcpToken({ id: 'T_1', name: 'Old laptop', lastUsedAt: '2026-10-20T08:00:00.000Z' }),
    mcpToken({ id: 'T_2', name: 'Cursor', lastUsedAt: '2026-10-31T11:00:00.000Z' }),
    mcpToken({ id: 'T_3', name: 'Never called' }),
    mcpToken({ id: 'T_4', name: 'Codex', lastUsedAt: '2026-10-30T20:00:00.000Z' }),
    mcpToken({ id: 'T_5', name: 'Claude Code', lastUsedAt: '2026-10-31T09:00:00.000Z' }),
  ];
  const viewOf = (list: typeof tokens) => ({
    ...agentTabViews.both,
    ownAgent: { paths: { hosted: true, mcp: true }, tokens: list },
  });
  const own = (html: string) => text(html.slice(html.indexOf('id="own-agent"')));

  it('shows up to three whole, the one used last first', () => {
    const { html } = render({ view: viewOf(tokens.slice(0, 3)) });
    expect(html).not.toContain('data-connections-folded');
    const plain = own(html);
    expect(plain.indexOf('Cursor')).toBeLessThan(plain.indexOf('Never called'));
    expect(plain.indexOf('Never called')).toBeLessThan(plain.indexOf('Old laptop'));
  });

  it('past three, shows the latest two and folds the rest into one line with the way to open them', () => {
    const { html } = render({ view: viewOf(tokens) });
    const plain = own(html);
    expect(html).toContain('data-connections-folded="3"');
    expect(plain).toContain('Cursor');
    expect(plain).toContain('Claude Code');
    for (const name of ['Codex', 'Old laptop', 'Never called']) expect(plain).not.toContain(`Revoke ${name}`);
    expect(plain).toMatch(/3 more connections, the latest call .+\. Show all 5/);
    expect(html).toMatch(/href="\/my\/agent\/connect"[^>]*>Connect another agent/);
  });
});

describe("the hosted agent's level, on its own page", () => {
  it('holds the three levels and Autopilot at its anchor, under a way back to the Agent tab', () => {
    const html = renderToStaticMarkup(<LevelScreen view={agentTabViews.both} now={NOW} />);
    expect(text(html)).toContain('How much it does by itself What the hosted agent starts and sends without you.');
    expect(html).toMatch(/href="\/my\/agent"[^>]*>.*Agent/s);
    for (const id of ['hosted-level', 'autopilot']) expect(html).toContain(`id="${id}"`);
    expect(html.match(/role="radio"/g)).toHaveLength(3);
  });

  it('says what brings the levels to someone without a key, a contributor with settings and no key too', () => {
    const noKey = {
      ...agentTabViews.both,
      contributor: agentTabViews.both.contributor ? { ...agentTabViews.both.contributor, credentials: [] } : null,
    };
    for (const view of [agentTabViews.ownOnly, noKey]) {
      const html = renderToStaticMarkup(<LevelScreen view={view} now={NOW} />);
      expect(html).not.toContain('role="radio"');
      expect(html).toMatch(/href="\/my\/agent\/key"[^>]*>Connect your Claude key/);
    }
  });

  it('sums the level up in its row: with the next issue, without it, and locked', () => {
    expect(levelSummaryOf('MANUAL', null, null)).toMatch(/^You start each issue\. /);
    expect(levelSummaryOf('NEXT', null, 'Next issue: in about 2 hours')).toMatch(/ · Next issue: in about 2 hours$/);
    expect(levelSummaryOf('AUTOPILOT', { unlocked: false }, null)).toContain('locked: it works as the level above');
    expect(levelSummaryOf('AUTOPILOT', { unlocked: true }, null)).not.toContain('locked');
    // Paused, the row does not say the level starts anything.
    expect(levelSummaryOf('NEXT', null, null, true)).toBe(
      'It starts the next issue by itself · contributing is paused',
    );
  });
});
