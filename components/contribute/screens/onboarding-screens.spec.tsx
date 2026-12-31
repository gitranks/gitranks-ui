import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/learn/issues.actions', () => ({ setLearnIssuesEmailAction: vi.fn() }));

const nav = vi.hoisted(() => ({ pathname: '/contribute', search: '' }));
const data = vi.hoisted(() => ({
  loadContribute: vi.fn(),
  viewerLogin: vi.fn(),
  loadIssues: vi.fn(),
  loadContributeSet: vi.fn(async () => null),
  loadContributeEmailSettings: vi.fn(async () => null),
  loadContributeActivity: vi.fn(async () => null),
  loadContributeVersion: vi.fn(async () => '4.2'),
  loadAttempt: vi.fn(),
  loadAttempts: vi.fn(),
  loadScheduleCounts: vi.fn(async () => undefined),
  loadRepliesWaiting: vi.fn(),
  loadIssueAttempt: vi.fn(async () => ({
    attemptId: 'A_1',
    mode: 'FIX',
    repo: 'driftwood-js/driftwood',
    number: 871,
    earlier: null,
  })),
}));
const { signIn } = vi.hoisted(() => ({ signIn: vi.fn() }));

vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }),
  usePathname: () => nav.pathname,
  useSearchParams: () => new URLSearchParams(nav.search),
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
  redirect: (url: string) => {
    throw new Error(`NEXT_REDIRECT ${url}`);
  },
}));
vi.mock('next-auth/react', () => ({ signIn, signOut: vi.fn(), useSession: () => ({ data: null }) }));
vi.mock('@/components/layout/signin-button', () => ({ default: () => <span data-avatar-menu /> }));
vi.mock('@/lib/workspace/settings/key-settings.actions', () => ({}));
vi.mock('@/lib/contribute/actions', () => ({}));
vi.mock('@/lib/workspace/issue/issue-actions', () => ({}));
vi.mock('@/lib/workspace/overview.data', () => data);
vi.mock('@/lib/workspace/setup/setup.data', () => ({}));
vi.mock('@/lib/workspace/settings/settings.data', () => data);
vi.mock('@/lib/workspace/pull-request/attempt.data', () => data);
vi.mock('@/lib/auth/viewer', () => ({ viewerLogin: data.viewerLogin }));
vi.mock('@/lib/contribute/contribute.data', () => data);
vi.mock('@/lib/workspace/gate.data', () => ({}));
vi.mock('@/lib/build/settings.data', () => ({ loadBuildSettings: vi.fn(async () => null) }));
vi.mock('@/lib/learn/settings.data', () => ({
  loadLearnEmailSettings: vi.fn(async () => null),
  loadLearnSetupForSettings: vi.fn(async () => null),
  loadLearnIssuesEmail: vi.fn(async () => null),
  loadLearnLessonIssuesEmail: vi.fn(async () => null),
}));
vi.mock('@/lib/newsletter/newsletter-row.data', () => ({ loadNewsletterRow: async () => null }));
vi.mock('@/lib/skills/skills.data', () => ({ loadSkillsMine: async () => undefined }));
vi.mock('@/lib/learn/settings.actions', () => ({}));
vi.mock('@/lib/learn/learn.data', () => ({ loadAttemptLesson: vi.fn(async () => null) }));

const { Landing } = await import('./landing');
const { SignInButton, SignInPanel } = await import('@/components/workspace/agent/sign-in-dialog');
const { startSignIn } = await import('@/lib/workspace/agent/start-sign-in');
const { SettingsView } = await import('@/app/(workspace)/my/settings/components/settings-view');
const { Dialog } = await import('@/components/ui/dialog');
const { views } = await import('@/lib/workspace/__fixtures__/contribute-views');

import type { ContributeView } from '@/lib/workspace/contribute.types';

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&#x27;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ');

const count = (html: string, needle: string) => html.split(needle).length - 1;

const KEY_HREF = 'href="/my/agent/key"';
const AGENT_HREF = 'href="/my/agent/connect"';
/** A visitor's way in: the flow's first step. */
const VISITOR_START = { href: '/contribute/start', signedIn: false } as Parameters<typeof Landing>[0]['start'];
const SIGNED_IN_START = { href: '/contribute/start/agent', signedIn: true } as Parameters<typeof Landing>[0]['start'];
const DIALOG_TRIGGER = 'aria-haspopup="dialog"';

describe('the landing', () => {
  it('walks a visitor from an issue to a merged pull request, in the order of the design', () => {
    const plain = text(renderToStaticMarkup(<Landing viewer="visitor" start={VISITOR_START} />));
    const sections = [
      'Fix real open-source issues with the AI you already pay for',
      'Two ways to contribute. Pick either, add the other later.',
      'More ways to spend credits you already have',
      'From an issue to a merged pull request',
      'Everything is set for you, and all of it is yours to change',
      'Honest with maintainers',
      'Questions',
      'Ready for your first issue?',
    ];

    const at = sections.map((heading) => plain.indexOf(heading));
    expect(at.every((index) => index >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(plain).toContain('Free to use. Nothing reaches GitHub without your OK. Leave any time.');
    // No invented example: with no proof read, no top card and no "Merged through GitRanks".
    expect(plain).not.toContain('Issue details are hidden until you see the full issue');
    expect(plain).not.toContain('Merged through GitRanks');
  });

  it('states the facts the product holds to', () => {
    const plain = text(renderToStaticMarkup(<Landing viewer="visitor" start={VISITOR_START} />));

    // The own agent's way, and the hosted agent's, each as four facts.
    expect(plain).toContain('A coding agent that speaks MCP');
    expect(plain).toContain('A Claude API key with its own spend limit');
    // GitHub access: after the first pull request, public repositories only.
    expect(plain).toContain('Only after you send your first pull request, and only on public repositories');
    expect(plain).toContain('Nothing on private repositories, never workflow files');
    // The maintainers' rails, in the band, and autopilot opening about a month after launch.
    expect(plain).toContain(
      "We open one pull request in a project at a time, follow each project's rules on AI, and stay out of projects that ask us to.",
    );
    expect(plain).toContain('Autopilot opens about a month after launch, and only if you turn it on');
    // Auto-reload's real money.
    expect(plain).toContain("keep auto-reload off: it can charge your card even while your plan's credits remain");
    expect(plain).not.toMatch(/Max 5x|Max 20x/);
  });

  it('has one start action, Start contributing, in the hero and again in the closing row: a link into the flow', () => {
    const html = renderToStaticMarkup(<Landing viewer="visitor" start={VISITOR_START} />);
    const starts = [...html.matchAll(/<a [^>]*data-landing-start[^>]*>([^<]*)<\/a>/g)];

    expect(html).toContain('data-landing-viewer="visitor"');
    expect(starts.map(([, label]) => label)).toEqual(['Start contributing', 'Start contributing']);
    for (const [tag] of starts) {
      expect(tag).toContain('href="/contribute/start"');
      expect(tag).toContain('data-contribute-source="contribute_landing"');
      expect(tag).not.toContain('data-sign-in');
    }
    // The hero's comes before the closing row's.
    expect(html.indexOf('data-landing-start')).toBeLessThan(html.indexOf('Ready for your first issue?'));
    expect(html.lastIndexOf('data-landing-start')).toBeGreaterThan(html.indexOf('Ready for your first issue?'));
    // No more start buttons: the ways are facts, and only the eight "Notify me" open the sign-in.
    expect(text(html)).not.toContain('Start with my Claude key');
    expect(text(html)).not.toContain('Connect my own agent');
    expect(count(html, DIALOG_TRIGGER)).toBe(8);
    expect(html).not.toContain(KEY_HREF);
    expect(html).not.toContain(AGENT_HREF);
    expect(html).not.toContain('data-landing="mid-setup"');
  });

  it("starts a signed-in user at the server's step, the button the same", () => {
    const html = renderToStaticMarkup(<Landing viewer="signed-in" start={SIGNED_IN_START} />);

    expect(count(html, 'href="/contribute/start/agent"')).toBe(2);
    expect(html).not.toContain(DIALOG_TRIGGER);
    expect(text(html)).not.toContain('Almost there');
  });

  it('takes a member reading how it works back to their issues', () => {
    const html = renderToStaticMarkup(<Landing viewer="signed-in" start={{ member: true }} />);
    const starts = [...html.matchAll(/<a [^>]*data-landing-start[^>]*>([^<]*)<\/a>/g)];

    expect(starts.map(([, label]) => label)).toEqual(['Go to your issues', 'Go to your issues']);
    for (const [tag] of starts) expect(tag).toContain('href="/contribute"');
  });

  it('says the workspace’s words: Pull requests, the Agent tab', () => {
    const plain = text(renderToStaticMarkup(<Landing viewer="visitor" start={VISITOR_START} />));

    expect(plain).toContain('You can add the other later on the Agent tab.');
    expect(plain).not.toContain('My contributions');
  });

  it("shows the user's coming-soon list as the API keeps it, and none of it to a visitor", () => {
    const signedIn = renderToStaticMarkup(
      <Landing viewer="signed-in" start={SIGNED_IN_START} noted={['GEMINI', 'CURSOR']} />,
    );
    const visitor = renderToStaticMarkup(<Landing viewer="visitor" start={VISITOR_START} preview noted={['GEMINI']} />);

    expect(count(signedIn, 'aria-pressed="true"')).toBe(2);
    expect(text(signedIn)).toContain("You're on the list for 2 of these.");
    expect(visitor).not.toContain('aria-pressed');
    expect(text(visitor)).not.toContain("You're on the list");
  });

  it('links the page for maintainers from the band, not from a line of its own', () => {
    const html = renderToStaticMarkup(<Landing viewer="signed-in" start={SIGNED_IN_START} />);

    expect(text(html)).toContain('For maintainers →');
    expect(text(html)).not.toContain('Maintain a repo?');
    expect(count(html, 'href="/contribute/maintainers"')).toBe(1);
  });
});

describe('the sign-in', () => {
  const panel = (props: Parameters<typeof SignInPanel>[0]) =>
    renderToStaticMarkup(
      <Dialog open>
        <SignInPanel {...props} />
      </Dialog>,
    );

  beforeEach(() => signIn.mockReset());

  it('says what GitHub shares, and that repo access waits for the first submit', () => {
    const html = panel({});
    const plain = text(html);

    expect(plain).toContain('GitRanks Contribute');
    expect(html).toMatch(/<h2[^>]*id="[^"]+"[^>]*>Sign in to continue<\/h2>/);
    expect(plain).toContain('GitHub shares your public profile and email with us, read-only.');
    expect(plain).toContain('You come straight back here');
    expect(plain).toContain("No access to your repos. That's asked once, at your first submit");
    expect(html).toMatch(/<button[^>]*data-sign-in="github"[^>]*>.*Continue with GitHub<\/button>/);
    expect(plain).toContain('Not now');
  });

  it('signs in with the identity sign-in, back to the landing', async () => {
    signIn.mockResolvedValue(undefined);
    await startSignIn();
    expect(signIn.mock.calls).toEqual([['github-basic', { redirectTo: '/contribute' }]]);
  });

  it('only goes back to the landing for a signed-in user seeing the visitor view', () => {
    const html = panel({ preview: true });

    expect(html.match(/<a [^>]*data-sign-in="preview"[^>]*>/)?.[0]).toContain('href="/contribute"');
    expect(html).not.toContain('data-sign-in="github"');
  });

  it('is closed until its button is pressed', () => {
    const html = renderToStaticMarkup(<SignInButton>Notify me</SignInButton>);

    expect(html).toContain(DIALOG_TRIGGER);
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain('Sign in to continue');
  });
});

describe('Settings, before onboarding', () => {
  const visit = (view: ContributeView) => {
    data.viewerLogin.mockResolvedValue('octocat');
    data.loadContribute.mockResolvedValue(view);
    data.loadIssues.mockResolvedValue(undefined);
    data.loadAttempts.mockResolvedValue(undefined);
    data.loadAttempt.mockResolvedValue(undefined);
    data.loadRepliesWaiting.mockResolvedValue([]);
    return SettingsView({ searchParams: Promise.resolve({}) });
  };

  it('opens to an onboarded user', async () => {
    await expect(visit(views.active)).resolves.toBeTruthy();
  });

  it('keeps Settings open to a contributor mid-setup, and to an account with no contributor row yet', async () => {
    await expect(visit(views.midSetup)).resolves.toBeTruthy();
    // A learner who has not connected an agent comes back here from their goal: the summary opens.
    await expect(visit(views.newcomer)).resolves.toBeTruthy();
  });
});
