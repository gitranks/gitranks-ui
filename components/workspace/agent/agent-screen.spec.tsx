import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/my/agent',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/lib/workspace/settings/key-settings.actions', () => ({}));
vi.mock('@/lib/workspace/mcp/mcp-oauth.actions', () => ({}));
const reads = vi.hoisted(() => ({
  loadContribute: vi.fn(),
  loadContributeActivity: vi.fn(async () => null),
  loadContributeSetup: vi.fn(),
  loadContributeSetupState: vi.fn(async () => 'none'),
  loadProviderInterests: vi.fn(async () => []),
  loadRuns: vi.fn(),
  loadScheduleCounts: vi.fn(async () => undefined),
}));
vi.mock('@/lib/workspace/overview.data', () => reads);
vi.mock('@/lib/workspace/setup/setup.data', () => reads);
vi.mock('@/lib/workspace/settings/settings.data', () => reads);
vi.mock('@/lib/workspace/agent/runs.data', () => ({ loadRuns: reads.loadRuns }));

const { AgentScreen } = await import('./agent-screen');
const { AgentView } = await import('./agent-view');
const { agentTabViews, NOW, views } = await import('@/lib/workspace/__fixtures__/contribute-views');
const { learnerPageOf, previewPageOf, pageOf, NO_GO, OWN_LEARN } = await import('@/lib/workspace/__fixtures__/runs');
const { activityOf, WORKING } = await import('@/lib/workspace/__fixtures__/agent-runs');

import type { ComponentProps } from 'react';

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&#x27;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ');

const render = (props: Partial<ComponentProps<typeof AgentScreen>> = {}) => {
  const html = renderToStaticMarkup(
    <AgentScreen view={agentTabViews.both} runs={previewPageOf()} now={NOW} {...props} />,
  );
  return { html, plain: text(html) };
};

describe('the Agent tab, both agents set up', () => {
  it('says what the tab is for, then the runs, the hosted agent and the own agent, in that order', () => {
    const { html, plain } = render();
    expect(plain).toContain('Agent What your agents are doing now, what they did, and how each is set up.');
    const order = ['id="runs"', 'id="hosted-agent"', 'id="own-agent"'].map((id) => html.indexOf(id));
    expect(order.every((at) => at > -1)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('shows each connection of the own agent, and says it serves both sides', () => {
    const { html, plain } = render();
    expect(plain).toContain('Your own agent For Contribute and Learn');
    expect(plain).toContain('Claude Code on macOS Connected Last call 3 hours ago · token gr_…Qx9z');
    expect(plain).toContain('Revoke Claude Code on macOS');
    expect(html).toMatch(/href="\/my\/agent\/connect"[^>]*>Connect another agent/);
    expect(html).toContain('href="/contribute/mcp"');
  });

  it("holds the hosted agent's four rows with Edit, what repos can ask, and what is coming", () => {
    const { html, plain } = render();
    expect(plain).toContain('Hosted agent Contribute only');
    // The level is a row that opens its own page: no radio cards here, and no Pause any more.
    expect(html).not.toContain('id="hosted-level"');
    expect(html).not.toContain('id="autopilot"');
    expect(html).not.toContain('role="radio"');
    expect(plain).toContain(
      'How much it does by itself You start each issue. Nothing runs until you press Start on an issue. Edit',
    );
    expect(plain).not.toContain('Pause contributing');
    expect(html.indexOf('href="/my/agent/level"')).toBeLessThan(html.indexOf('href="/my/agent/key"'));
    expect(plain).toContain('Claude API key …k3Qa · works Edit');
    expect(plain).toContain('Model and effort Claude Sonnet 5.5, medium effort Edit');
    expect(plain).toContain('Budget and pacing $63.40 of $200 used this cycle · renews Nov 14 · up to $5 a run Edit');
    expect(html).toMatch(/<meter[^>]*aria-label="Spent this cycle"[^>]*max="200"[^>]*value="63.4"/);
    for (const page of ['/my/agent/level', '/my/agent/key', '/my/agent/model', '/my/agent/budget']) {
      expect(html).toContain(`href="${page}"`);
    }
    expect(html).toContain('data-repo-rules-note');
    expect(plain).toContain('Coming soon for the hosted agent: your ChatGPT plan');
  });

  it("says a paused account's refused key, with the way to replace it, and no Resume", () => {
    const paused = { ...agentTabViews.both, ...views.paused, ownAgent: agentTabViews.both.ownAgent };
    const { html, plain } = render({ view: paused });
    expect(html).toContain('data-notice="key-invalid"');
    expect(html).toMatch(/href="\/my\/agent\/key\?replace=1"[^>]*>Connect a new key/);
    expect(plain).toContain('Contributing is paused until you connect a working one.');
    expect(plain).not.toContain('Resume');
    expect(html).toContain('data-hosted-level=');
    // The level row does not say the level starts anything while paused.
    expect(plain).toContain('How much it does by itself You start each issue · contributing is paused Edit');
    expect(html).not.toContain('data-notice="paused"');
  });

  it('previews the latest runs: the four tiles, the reference line, the Learn pill, the outcome and the cost', () => {
    const { html, plain } = render();
    expect(html).toMatch(/href="\/my\/agent\/runs"[^>]*>All runs →/);
    expect(plain).toContain('Every run an agent made for you, all time. Times are UTC.');
    expect(plain).toMatch(/Runs 26 6 didn't start Spent \$2\.35 \$0\.12 a started run/);
    expect(plain).toContain('Pull requests 5 3 open · 1 merged');
    expect(plain).toContain('No-go rate 65% 13 of 20 started');
    expect(plain).toContain('Issue and agent Outcome Cost');
    expect(html).toContain('href="https://github.com/can1357/oh-my-pi/issues/16734"');
    expect(html).toContain('href="https://github.com/tidewave/tide/pull/2207"');
    // The Learn run carries the pill, and the own agent's run costs nothing through us: no cost, not a dash.
    const learnRow = html.slice(html.indexOf(`data-run="${OWN_LEARN.attemptId}"`));
    const learnText = text(learnRow.slice(0, learnRow.indexOf('</tr>')));
    expect(learnText).toMatch(
      /tidewave\/tide Issue #958 ↗ \(opens GitHub\) PR #2207 ↗ \(opens GitHub\) Learn Dark mode toggle flashes on first load Your own agent · Claude Code · first attempt · Oct 31, 16:20/,
    );
    expect(learnText).not.toMatch(/—|\$0(?![.\d])/);
    expect(plain).toContain('Hosted · Opus 5.5 · first attempt · Oct 31, 22:35');
    expect(plain).toContain('↳ follow-up');
    expect(html).toContain(`href="/my/pull-requests/by-attempt/${NO_GO.attemptId}"`);
  });

  it('never grows past five runs', () => {
    const many = previewPageOf({
      items: Array.from({ length: 8 }, (_, at) => ({ ...NO_GO, attemptId: `R_${at}` })),
    });
    const { html } = render({ runs: many });
    const table = html.slice(
      html.indexOf('data-runs-preview'),
      html.indexOf('</table>', html.indexOf('data-runs-preview')),
    );
    expect(table.match(/data-run="/g)).toHaveLength(5);
  });
});

describe('the Agent tab, by who uses it (W1 §9.4)', () => {
  it('shows a contributor with their own agent alone what the hosted agent is, and the key to start it', () => {
    const { html, plain } = render({ view: agentTabViews.ownOnly });
    expect(html).toContain('data-hosted="pitch"');
    expect(plain).toContain('Where it runs');
    expect(plain).toContain('What it costs');
    expect(html).toMatch(/href="\/my\/agent\/key"[^>]*>Use a Claude key/);
    expect(plain).not.toContain('Budget and pacing');
  });

  it('offers no level, no autopilot and no Resume without a key', () => {
    const paused = {
      ...agentTabViews.ownOnly,
      contributor: { ...agentTabViews.ownOnly.contributor, status: 'PAUSED' as const },
    };
    for (const view of [agentTabViews.ownOnly, agentTabViews.learner, paused]) {
      const { html, plain } = render({ view, runs: learnerPageOf() });
      expect(html).not.toContain('id="hosted-level"');
      expect(html).not.toContain('id="autopilot"');
      expect(plain).not.toContain('Pause contributing');
      expect(plain).not.toContain('Resume');
    }
  });

  it('leaves the pull request and attempts limits to Settings, and the model row to the model', () => {
    const plan = {
      ...agentTabViews.ownOnly,
      contributor: { ...agentTabViews.both.contributor, credentials: [] },
    };
    const { html } = render({ view: plan });
    expect(html).not.toContain('href="/my/agent/model#prs"');
    expect(html).not.toContain('/my/settings/pull-requests');
    expect(render().plain).toContain('Model and effort Claude Sonnet 5.5, medium effort Edit');
  });

  it('closes the hosted agent to one line for a learner, opening its pitch in place, and shows no spend', () => {
    const { html, plain } = render({
      view: agentTabViews.learner,
      runs: learnerPageOf(),
      activity: activityOf(WORKING),
    });
    expect(plain).toContain('Agent What your agent is doing now, what it did, and how it is set up.');
    expect(html.indexOf('id="runs"')).toBeLessThan(html.indexOf('id="own-agent"'));
    expect(plain).toContain('Hosted agent · for Contribute · not set up. What it is');
    expect(html).toMatch(/aria-expanded="false"[^>]*>What it is<\/button>/);
    // The pitch is there, folded, for the button to open.
    expect(html).toMatch(/<div id="[^"]+" hidden="">.*Use a Claude key/s);
    expect(plain).toContain('Every run your agent made for you. Times are UTC.');
    expect(plain).toContain('Runs 9 1 at work now');
    expect(plain).toContain('Pull requests 4 3 open · 1 merged');
    expect(plain).toContain('Lessons written 7 5 passed by you');
    expect(plain).not.toContain('Spent');
    expect(plain).not.toContain('No-go rate');
    expect(plain).toContain('Issue and agent Outcome');
    expect(plain).not.toContain('Cost');
    expect(plain.match(/ Learn /g)?.length).toBeGreaterThanOrEqual(3);
  });

  it('asks someone with the hosted agent alone to connect their own', () => {
    const { html, plain } = render({ view: agentTabViews.hostedOnly });
    expect(plain).toContain('No agent is connected.');
    expect(html).toMatch(/href="\/my\/agent\/connect"[^>]*>Connect your agent/);
    expect(html).toContain('href="/my/agent/level"');
  });

  it("puts the key's trouble above the hosted agent, and its row says it", () => {
    const { html, plain } = render({ view: agentTabViews.keyInvalid });
    const notice = html.indexOf('data-notice="key-invalid"');
    expect(notice).toBeGreaterThan(html.indexOf('id="hosted-agent"'));
    expect(notice).toBeLessThan(html.indexOf('data-hosted-level='));
    expect(notice).toBeLessThan(html.indexOf('id="own-agent"'));
    expect(plain).toContain('Claude API key …k3Qa · refused by Anthropic');
  });

  it("puts a held account's notice on top", () => {
    const held = { ...agentTabViews.both, contributor: views.suspended.contributor };
    const { html } = render({ view: held });
    const notice = html.indexOf('data-notice="suspended"');
    expect(notice).toBeGreaterThan(-1);
    expect(notice).toBeLessThan(html.indexOf('id="own-agent"'));
  });

  it('says there are no runs yet, naming both sides', () => {
    const none = pageOf({ items: [], repos: [], days: [] });
    const { plain, html } = render({ runs: none });
    expect(plain).toContain(
      'No runs yet. Ask Claude: “Find me an open-source issue to work on with GitRanks.” Or start an issue on Contribute or Learn .',
    );
    expect(html).toMatch(/data-runs="none"[^>]*>.*href="\/contribute".*href="\/learn\/issues"/);
  });

  it('with no agent of its own connected, the no-runs line asks nothing of one', () => {
    const none = pageOf({ items: [], repos: [], days: [] });
    const { plain } = render({ runs: none, view: { ...agentTabViews.both, ownAgent: undefined } });
    expect(plain).toContain('No runs yet. Start an issue on Contribute or Learn .');
  });

  it("says when the runs or the connections didn't load, and the rest of the page works", () => {
    const { plain, html } = render({ runs: undefined, view: { ...agentTabViews.both, ownAgent: undefined } });
    expect(plain).toContain("The runs didn't load. Reload to try again.");
    expect(plain).toContain("Your connections didn't load. Reload to try again.");
    expect(html).toContain('href="/my/agent/level"');
  });
});

describe('AgentView', () => {
  it('reads the latest five runs, all time, for the preview', async () => {
    reads.loadContribute.mockResolvedValue(agentTabViews.both);
    reads.loadRuns.mockResolvedValue(previewPageOf());
    const html = renderToStaticMarkup(await AgentView());
    expect(reads.loadRuns).toHaveBeenCalledWith({}, { size: 5 });
    expect(html).toContain('data-runs-preview');
  });
});

describe('the Agent tab with nothing connected', () => {
  it('shows the two ways as cards, your own agent first and recommended, then what comes next', () => {
    const { html, plain } = render({ view: agentTabViews.nothing, runs: pageOf({ items: [] }) });
    expect(plain).toContain(
      'Who does the work: your own agent on your computer, or the hosted agent on your Claude key. Neither is set up yet.',
    );
    const own = html.indexOf('data-agent-way="own"');
    const hosted = html.indexOf('data-agent-way="hosted"');
    expect(own).toBeGreaterThan(-1);
    expect(hosted).toBeGreaterThan(own);
    expect(plain).toContain('Your own agent Recommended Where it runs');
    expect(plain).toContain('What it is for Contribute and Learn');
    expect(plain).toContain('What it is for Contribute only. Learn always uses your own agent.');
    expect(html).toContain('href="/contribute/mcp"');
    expect(html).toMatch(/href="\/my\/agent\/connect"[^>]*>Connect your agent/);
    expect(html).toMatch(/href="\/my\/agent\/key"[^>]*>Use a Claude key/);
    expect(plain).toContain(
      'Next, pick an issue on Contribute or Learn and press Start. You can set up the other way later.',
    );
    expect(html).toMatch(/data-agent-first-next=""[^>]*>.*href="\/contribute".*href="\/learn\/issues"/);
    expect(html).not.toContain('id="own-agent"');
    expect(html).not.toContain('id="hosted-agent"');
    expect(html).not.toContain('id="runs"');
    expect(plain).not.toContain('Connect your Claude key to start');
  });

  it('is not shown when their own agent was not read: the read failed, not "nothing connected"', () => {
    const { html } = render({ view: { ...agentTabViews.nothing, ownAgent: undefined } });
    expect(html).toContain('data-own-agent="failed"');
    expect(html).not.toContain('data-agent-first');
  });

  it('keeps the runs when there are some', () => {
    const { html } = render({ view: agentTabViews.nothing, runs: previewPageOf() });
    expect(html).toContain('id="runs"');
  });

  it('leads a person with neither sign into the flow', () => {
    const { html, plain } = render({ view: agentTabViews.noSign, runs: pageOf({ items: [] }) });
    expect(html).toContain('data-agent-first="none"');
    expect(html).toMatch(/href="\/contribute\/start\/agent\/own"[^>]*>Connect your agent/);
    expect(html).toMatch(/href="\/contribute\/start\/agent\/key"[^>]*>Use a Claude key/);
    expect(plain).toContain('Then you pick your first issue.');
  });

  it("leads a person with the Learn sign only to the Agent tab's connect page, and their Claude key into the flow", () => {
    const { html, plain } = render({ view: agentTabViews.learnSignOnly, runs: pageOf({ items: [] }) });
    expect(html).toContain('data-agent-first="learn"');
    expect(html).toMatch(/href="\/my\/agent\/connect"[^>]*>Connect your agent/);
    // The hosted agent works for Contribute only: its key goes through Contribute's flow.
    expect(html).toMatch(/href="\/contribute\/start\/agent\/key"[^>]*>Use a Claude key/);
    expect(plain).toContain('Next, pick an issue on Contribute or Learn and press Start.');
  });

  it.each<[string, string | null | undefined, string | null | undefined, string, string, string]>([
    ['no sign', null, null, 'none', '/contribute/start/agent/own', '/contribute/start/agent/key'],
    ['the Contribute sign only', 'AT', null, 'contribute', '/my/agent/connect', '/my/agent/key'],
    ['the Learn sign only', null, 'AT', 'learn', '/my/agent/connect', '/contribute/start/agent/key'],
    ['both signs', 'AT', 'AT', 'contribute', '/my/agent/connect', '/my/agent/key'],
    // Not known, and never set up before the signs: the Learn sign closes nothing, the Contribute sign is no sign.
    ['the signs not known', undefined, undefined, 'learn', '/my/agent/connect', '/contribute/start/agent/key'],
  ])('with %s, its buttons lead by the signs', (_who, contribute, learn, mark, own, key) => {
    const at = (value: string | null | undefined) => (value === 'AT' ? '2026-11-25T09:00:00.000Z' : value);
    const view = {
      ...agentTabViews.noSign,
      contributor: {
        ...agentTabViews.noSign.contributor,
        contributeOnboardedAt: at(contribute),
        learnOnboardedAt: at(learn),
      },
    };
    const { html } = render({ view, runs: pageOf({ items: [] }) });
    expect(html).toContain(`data-agent-first="${mark}"`);
    expect(html).toContain(`href="${own}"`);
    expect(html).toContain(`href="${key}"`);
  });

  it('is not shown while a token waits for its agent, or anything is connected', () => {
    for (const view of [views.midSetup, agentTabViews.ownOnly, agentTabViews.hostedOnly, agentTabViews.both]) {
      expect(render({ view }).html).not.toContain('data-agent-first');
    }
  });
});
