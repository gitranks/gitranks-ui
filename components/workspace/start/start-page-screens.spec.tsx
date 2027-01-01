import type { ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/my/start/driftwood-js/driftwood/934',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('next-auth/react', () => ({ signIn: vi.fn(), useSession: () => ({ data: null }) }));
vi.mock('@/lib/workspace/mcp/mcp-oauth.actions', () => ({}));

const { StartPageScreen } = await import('./start-page-screen');
const { AgentConnectView } = await import('@/components/workspace/agent/agent-connect-view');
const { START_REF, startConnection, startIssue, startViewOf, startViews } = await import(
  '@/lib/workspace/start/__fixtures__/start-page'
);
const { startBackOf } = await import('@/lib/workspace/start/start-page');
const { placesWordsOf } = await import('@/lib/workspace/start/places-words');

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&#x27;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ')
    .trim();

const NOW = new Date('2026-10-28T12:00:00.000Z');
const ISSUE_URL = 'https://github.com/driftwood-js/driftwood/issues/934';
const noop = () => {};

const connectSteps = (
  <AgentConnectView
    embedded
    client="claude-code"
    onClient={noop}
    stage="none"
    shown={null}
    os="mac"
    detectedOs="mac"
    onOs={noop}
    onCreate={noop}
    onAdded={noop}
    onReopen={noop}
    onReplace={noop}
  />
);

const screen = (props: Partial<ComponentProps<typeof StartPageScreen>> = {}) => {
  const html = renderToStaticMarkup(
    <StartPageScreen
      issueRef={START_REF}
      issue={startViews.open}
      connection={startConnection}
      connect={connectSteps}
      onCheckAgain={noop}
      back={startBackOf()}
      frame="tabs"
      now={NOW}
      {...props}
    />,
  );
  return { html, plain: text(html) };
};

describe('the Start page', () => {
  it('shows the issue, then the three steps, with the Fix prompt and its page opening', () => {
    const { html, plain } = screen();
    expect(plain).toContain('Issues for you');
    expect(html).toContain('href="/contribute#issues"');
    expect(plain).toContain(
      'Fix this issue Your agent fixes this issue on your computer and shows you the change. After you say yes, it opens the pull request from your GitHub account.',
    );
    expect(plain).not.toContain('Learn ');
    expect(plain).toContain('driftwood-js/driftwood Issue #934');
    expect(html).toContain(`href="${ISSUE_URL}"`);
    expect(plain).toContain('TypeScript Size small');
    expect(plain).toContain('Route params lose their type after a redirect');
    expect(plain).toContain('Why it was picked: A small fix in the router your goal is about');
    expect(plain).toContain('1 · Connect your agent Done Claude is connected. Its last call was 1 minute ago.');
    expect(plain).toContain(
      '2 · Paste this in Claude In a terminal, in any folder. Your agent copies the project to your computer and fixes the issue.',
    );
    expect(plain).toContain(`Fix ${ISSUE_URL} with GitRanks`);
    expect(plain).not.toContain('GitRanks Learn');
    expect(plain).toContain('Copy the prompt');
    expect(html).toContain('data-contribute-source="contribute_start_copy"');
    expect(plain).toContain('3 · This issue’s page opens Waiting for Claude');
    expect(plain).toContain('You can close it: the work shows under Right now on the Contribute tab.');
    expect(plain).toContain('Nothing after a few minutes? Check your agent’s connection · Pick another issue');
    expect(html).toContain('data-start-page="waiting"');
  });

  it('words the size XL', () => {
    const { plain } = screen({ issue: startViewOf({ issue: { ...startIssue, size: 'XL' } }) });
    expect(plain).toContain('TypeScript Size very large');
  });

  it('leaves out a size it does not know', () => {
    const { plain } = screen({ issue: startViewOf({ issue: { ...startIssue, size: 'NEW_ONE' as never } }) });
    expect(plain).toContain('TypeScript');
    expect(plain).not.toMatch(/Size|NEW_ONE/);
  });

  it("with VS Code connected, says the prompt goes in VS Code's chat, not a terminal", () => {
    const { plain } = screen({ connection: { ...startConnection, client: 'vscode' } });
    expect(plain).toContain(
      "2 · Paste this in VS Code In VS Code's chat, in Agent mode. Your agent copies the project to your computer and fixes the issue.",
    );
    expect(plain).not.toContain('In a terminal');
  });

  it("shows owner/repo#n when GitHub's title was not read, and goes on", () => {
    const { html, plain } = screen({ issue: startViews.untitled });
    expect(html).toContain('data-start-issue="unread"');
    expect(plain).toContain('driftwood-js/driftwood#934');
    expect(plain).not.toContain('Size small');
    expect(html).toContain('data-start-page="waiting"');
  });

  it('keeps step 1 to connect under a refusal, and hides steps 2 and 3', () => {
    const { html, plain } = screen({ issue: startViews.taken, connection: null });
    expect(html).toContain('data-connect-mode="embedded"');
    expect(html).toContain('data-start-refusal="TAKEN"');
    expect(plain).toContain("Someone else's agent took this issue. Issues for you →");
    expect(plain).not.toContain('2 · ');
  });

  it('draws the limit in its one notice, and a note to us for an account GitRanks holds', () => {
    const limit = screen({ issue: startViews.limitPrs });
    expect(limit.html).toContain('data-limit-notice="2"');
    expect(limit.plain).toContain('2 of your pull requests are waiting on maintainers.');
    const held = screen({ issue: startViews.accountPaused });
    expect(held.html).toContain('href="mailto:hello@gitranks.com"');
  });

  it('every place taken: names who holds them, offers one more, and keeps the notice in place once saved', () => {
    const places = {
      holders: [{ id: 'A_7', repo: 'acme/widgets', number: 7, agent: 'HOSTED' as const, agentName: null }],
      limit: 1,
      most: 3,
    };
    const issue = startViewOf({ refusal: 'LIMIT_REACHED', limit: 'attempts_at_a_time', places });
    const full = screen({ issue });
    expect(full.html).toContain('data-start-refusal="LIMIT_REACHED"');
    // The issue is a link: the text between tags reads "#7 ." here.
    expect(full.plain.replaceAll(' .', '.')).toContain(
      'Your hosted agent is working on acme/widgets#7. You run 1 issue at a time with the hosted agent. Allow 2 to start this one now, or start it when that run ends.',
    );
    expect(full.plain).toContain('Allow 2 at a time');
    expect(full.html).toContain('href="/my/pull-requests/by-attempt/A_7"');
    expect(full.plain).not.toContain('2 · ');

    // Saved: the issue read again has room; the notice stays, its button off and the status under it.
    const words = placesWordsOf(places);
    const saved = screen({
      issue: startViewOf(),
      allow: { saving: false, saved: 2, failed: null, kept: words, onAllow: vi.fn() },
    });
    expect(saved.html).toContain('data-places-saved=""');
    expect(saved.html).toMatch(/<button[^>]*aria-disabled="true"[^>]*>Allow 2 at a time/);
    expect(saved.plain).toContain('A place is free now: this one can start.');
    expect(saved.html).not.toContain('data-start-refusal');
    expect(saved.plain.replaceAll(' .', '.')).toContain('Saved: 2 at a time. You can change it in Settings.');
    expect(saved.plain).toContain('2 · ');
  });

  it('after 30 minutes says so, with Check again', () => {
    const { html, plain } = screen({ timedOut: true });
    expect(html).toContain('data-start-page="timeout"');
    expect(plain).toContain(
      'Nothing from your agent yet. Check that it is connected, or paste the prompt again. Check again',
    );
  });
});

describe('the Start page as a part of another page', () => {
  it('draws a first section and numbers the steps after it from 2, dimmed and inert when locked', () => {
    const { html, plain } = screen({
      issue: null,
      connection: null,
      connect: null,
      firstSection: <section data-first="">1 · Sign in</section>,
      locked: true,
      frame: 'flow',
    });
    expect(plain).toContain('1 · Sign in');
    expect(plain).toContain('2 · Connect your agent');
    expect(plain).toContain('3 · Paste one prompt in your agent');
    expect(plain).toContain('4 · This issue’s page opens');
    expect(html).toContain('data-start-locked=""');
    expect(html).toMatch(/<div inert=""/);
    // No back link row of its own.
    expect(plain).not.toContain('Issues for you');
    // Nothing read: the issue it was handed.
    expect(plain).toContain('The issue you picked Issue #934 ↗');
  });

  it("takes the card's repo and title over a read", () => {
    const { plain } = screen({ issue: null, card: { repo: 'acme/router', title: 'A title it knows' } });
    expect(plain).toContain('acme/router Issue #934');
    expect(plain).toContain('A title it knows');
  });
});
