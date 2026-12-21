import { beforeEach, describe, expect, it, vi } from 'vitest';

import { contributeSection } from './proxy-rules';
import { answersOf, copyAt, HINT, NOT_FOUND, PAGE, SESSION } from '@/__fixtures__/proxy-answers';

const { access, open, ledgerOpen, timelineGate } = vi.hoisted(() => ({
  access: vi.fn(async (_req: unknown) => 'hidden'),
  open: vi.fn(async (_now: number) => false),
  ledgerOpen: vi.fn(async (_now: number) => false),
  timelineGate: vi.fn(async (_pr: unknown): Promise<unknown> => null),
}));
vi.mock('@/lib/workspace/preview-gate', () => ({ requestContributeAccess: access, contributeOpen: open }));
vi.mock('./ledger-gate', () => ({ contributeLedgerOpen: ledgerOpen }));
vi.mock('./pr-timeline-gate', () => ({ prTimelineGateOf: timelineGate }));

const answer = answersOf(contributeSection);
const signedIn = (path: string) => answer(path, { cookie: SESSION });
const HOME = { kind: 'moved', path: '/contribute', status: 307, keepSearch: false };
/** The landing's own answer: where its Markdown is, and that it differs by `Accept`. */
const LANDING = {
  kind: 'page',
  headers: { Link: '</contribute/agents.md>; rel="alternate"; type="text/markdown"', Vary: 'Accept' },
};

beforeEach(() => {
  access.mockReset();
  access.mockResolvedValue('hidden');
  open.mockReset();
  open.mockResolvedValue(false);
  ledgerOpen.mockReset();
  ledgerOpen.mockResolvedValue(false);
  timelineGate.mockReset();
  timelineGate.mockResolvedValue({ kind: 'page', partial: false, confirmed: true });
});

describe("Contribute's pages", () => {
  it.each([
    '/contribute',
    '/contribute/about',
    '/contribute/connect',
    '/contribute/settings',
    '/contribute/issues',
    '/contribute/mcp',
    '/contribute/faq',
    '/contribute/continue',
  ])('answer %s with the 404 to anyone the API does not let in', async (path) => {
    for (const cookie of [undefined, SESSION]) expect(await answer(path, { cookie })).toEqual(NOT_FOUND);
  });

  it('once launched, let everyone see the landing, the MCP docs and the questions', async () => {
    open.mockResolvedValue(true);
    for (const path of ['/contribute', '/contribute/', '/contribute?as=visitor']) {
      expect(await answer(path), path).toEqual(LANDING);
    }
    for (const path of ['/contribute/about', '/contribute/mcp', '/contribute/faq', '/contribute/continue']) {
      expect(await answer(path), path).toEqual(PAGE);
    }
    expect(await signedIn('/contribute')).toEqual(LANDING);
    expect(access).not.toHaveBeenCalled();
  });

  it("keep what is left under a contribution's old address behind the gate (the address itself redirects first)", async () => {
    for (const path of ['/contribute/attempts', '/contribute/attempts/A_1/files', '/contribute/attempts/A_1/runs']) {
      expect(await answer(path), path).toEqual(NOT_FOUND);
    }
  });

  it('once launched, keep every other page for signed-in users the API lets in', async () => {
    open.mockResolvedValue(true);
    for (const path of ['/contribute/connect', '/contribute/issues', '/contribute/settings', '/contribute%2Fme']) {
      expect(await answer(path), path).toEqual(NOT_FOUND);
    }
    expect(open).not.toHaveBeenCalled();
  });

  it("send a company-managed account to Contribute's home, which says why, and let the flow's steps say it there", async () => {
    access.mockResolvedValue('managed');
    expect(await signedIn('/contribute/issues')).toEqual(HOME);
    expect(await signedIn('/contribute/start')).toEqual(PAGE);
  });

  it("send a new account being set up to Contribute's home, which lets it through and says so", async () => {
    access.mockResolvedValue('setting-up');
    for (const path of ['/contribute/issues', '/contribute/settings']) {
      expect(await signedIn(path), path).toEqual(HOME);
    }
    expect(await signedIn('/contribute')).toEqual(LANDING);
  });

  it('let in a signed-in user the API lets in', async () => {
    access.mockResolvedValue('allowed');
    expect(await signedIn('/contribute/settings')).toEqual(PAGE);
  });

  it('keep the 404 for a visitor on the bare answer address', async () => {
    for (const path of ['/contribute/answer', '/contribute/answer/', '/contribute/settings']) {
      expect(await answer(path), path).toEqual(NOT_FOUND);
    }
  });

  it('are the only ones asked about', async () => {
    expect(await signedIn('/contributors')).toEqual(PAGE);
    expect(await answer('/by/stars/1')).toEqual(PAGE);
    expect(access).not.toHaveBeenCalled();
  });
});

describe('the landing for agents (Markdown)', () => {
  it('answers `/contribute.md` from its route', async () => {
    expect(await answer('/contribute.md')).toEqual(copyAt('/api/contribute/landing.md'));
  });

  it('answers the Markdown when Accept prefers it', async () => {
    open.mockResolvedValue(true);
    for (const cookie of [undefined, SESSION]) {
      expect(await answer('/contribute', { cookie, accept: 'text/markdown, */*;q=0.1' })).toEqual({
        kind: 'show',
        path: '/contribute/agents.md',
        cache: 'no-cache-vary-accept',
      });
    }
  });

  it('answers the HTML with its headers to everyone else', async () => {
    open.mockResolvedValue(true);
    for (const cookie of [undefined, HINT, SESSION]) {
      expect(await answer('/contribute', { cookie, accept: 'text/html,*/*;q=0.8' }), cookie).toEqual(LANDING);
    }
  });

  it('keeps the 404 before the launch, for Markdown too', async () => {
    expect(await answer('/contribute', { accept: 'text/markdown' })).toEqual(NOT_FOUND);
  });

  it('opens /contribute/agents.md with the landing', async () => {
    open.mockResolvedValue(true);
    expect(await answer('/contribute/agents.md')).toEqual(PAGE);
  });

  it("is the landing's alone, not that of how Contribute works", async () => {
    open.mockResolvedValue(true);
    expect(await answer('/contribute/about', { accept: 'text/markdown' })).toEqual(PAGE);
  });
});

describe("the steps of Contribute's flow", () => {
  const STEPS = [
    '/contribute/start',
    '/contribute/start?languages=go&kinds=bug',
    '/contribute/start/agent',
    '/contribute/start/agent/own?from=agent',
    '/contribute/start/agent/key',
    '/contribute/start/issue',
  ];

  it('once launched, are open to a visitor as the landing is, nothing asked about them', async () => {
    open.mockResolvedValue(true);
    for (const path of STEPS) expect(await answer(path), path).toEqual(PAGE);
    expect(access).not.toHaveBeenCalled();
  });

  it('before the launch, answer a visitor and an account off the preview with the 404', async () => {
    for (const cookie of [undefined, SESSION]) {
      for (const path of STEPS) expect(await answer(path, { cookie }), path).toEqual(NOT_FOUND);
    }
  });

  it('keep a new account being set up on the step, before the launch and after', async () => {
    access.mockResolvedValue('setting-up');
    for (const launched of [false, true]) {
      open.mockResolvedValue(launched);
      for (const path of STEPS) expect(await signedIn(path), path).toEqual(PAGE);
    }
  });
});

describe('pull request timelines', () => {
  const TIMELINE = '/contribute/pr/acme/widgets/42';
  const PR = { nameWithOwner: 'acme/widgets', number: 42 };

  it('a shown page goes on, asked about signed out, and says where its Markdown twin is', async () => {
    for (const cookie of [undefined, SESSION]) {
      expect(await answer(TIMELINE, { cookie })).toEqual({
        kind: 'page',
        headers: { Link: `<${TIMELINE}/timeline.md>; rel="alternate"; type="text/markdown"` },
      });
      expect(timelineGate).toHaveBeenLastCalledWith(PR);
    }
    expect(access).not.toHaveBeenCalled();
  });

  it('its twin and its picture go on when the page does, without that header, as a page not confirmed', async () => {
    for (const path of [`${TIMELINE}/timeline.md`, `${TIMELINE}/card.png?v=abc`]) {
      expect(await answer(path), path).toEqual(PAGE);
      expect(timelineGate).toHaveBeenLastCalledWith(PR);
    }
    timelineGate.mockResolvedValueOnce({ kind: 'page', partial: false, confirmed: false });
    expect(await answer(TIMELINE)).toEqual(PAGE);
    expect(access).not.toHaveBeenCalled();
  });

  it.each(['', '/timeline.md', '/card.png'])(
    'a missing one is the 404, a moved one goes to its address now, with the query: page%s',
    async (file) => {
      timelineGate.mockResolvedValueOnce({ kind: 'missing' });
      expect(await answer(`${TIMELINE}${file}`)).toEqual(NOT_FOUND);
      timelineGate.mockResolvedValueOnce({ kind: 'redirect', path: '/contribute/pr/acme/gadgets/42' });
      expect(await answer(`${TIMELINE}${file}?utm_source=x`)).toEqual({
        kind: 'moved',
        path: `/contribute/pr/acme/gadgets/42${file}`,
        status: 307,
        keepSearch: true,
      });
    },
  );

  it('the short address skips every gate: its route handler answers', async () => {
    expect(await answer('/contribute/pr/6728f0c2a1b2c3d4e5f60718')).toEqual(PAGE);
    expect(access).not.toHaveBeenCalled();
    expect(timelineGate).not.toHaveBeenCalled();
  });
});

describe('the ledger (its own switch)', () => {
  it('closed, answers a visitor without a session with the 404, and lets a signed-in one on to the page', async () => {
    for (const path of ['/contribute/ledger', '/contribute/ledger/']) {
      expect(await answer(path), path).toEqual(NOT_FOUND);
    }
    expect(await signedIn('/contribute/ledger')).toEqual(PAGE);
    expect(access).not.toHaveBeenCalled();
  });

  it('lets everyone in once public, whatever the Contribute preview says', async () => {
    ledgerOpen.mockResolvedValue(true);
    expect(await answer('/contribute/ledger')).toEqual(PAGE);
    expect(open).not.toHaveBeenCalled();
    expect(access).not.toHaveBeenCalled();
  });
});

describe('the pages open whoever sees Contribute', () => {
  it.each([
    '/contribute/maintainers',
    '/contribute/maintainers/',
    '/contribute/maintainers/report',
    '/contribute/maintainers/report/',
    '/Contribute/Maintainers/Report',
    '/contribute//maintainers//report',
    '/contribute/authorize',
    '/contribute/authorize/',
  ])('let everyone reach %s, asking nothing', async (path) => {
    for (const cookie of [undefined, SESSION]) expect(await answer(path, { cookie })).toEqual(PAGE);
    expect(access).not.toHaveBeenCalled();
  });

  it.each([
    '/contribute/authorize/x',
    '/contribute/maintainers/x',
    '/contribute/maintainers%2F..%2Fsettings',
    '/contribute/maintainers/report/x',
    '/contribute/maintainers/reports',
    '/contribute/maintainers/report%2F..%2F..%2Fme',
    '/contribute/maintainers/%E0%A4%A',
    '/contribute/me',
  ])('keep %s behind the gate', async (path) => {
    expect(await answer(path)).toEqual(NOT_FOUND);
  });
});
