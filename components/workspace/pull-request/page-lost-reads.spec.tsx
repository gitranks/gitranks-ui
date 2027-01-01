// @vitest-environment jsdom
import type { DocumentNode } from 'graphql';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ graphqlDirect: vi.fn(), graphqlDirectPartial: vi.fn() }));
const pageData = vi.hoisted(() => ({
  loadPullRequestPage: vi.fn(),
  loadBlockedWalkthroughs: vi.fn(),
  // Approve's own reads, on the page while the fix waits for it: answered, so what it says comes from the attempt.
  loadPullRequestApproval: vi.fn(
    async () => (await import('@/lib/workspace/__fixtures__/pull-request')).prApprovals.send,
  ),
  loadFlaggedFiles: vi.fn(async () => null),
}));
const loadIssueAttempt = vi.hoisted(() => vi.fn());
vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/my/pull-requests/acme/widgets/42',
  useSearchParams: () => new URLSearchParams(),
  redirect: (to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  },
}));
vi.mock('@/lib/graphql/graphql-direct', () => api);
vi.mock('@/lib/auth/viewer', () => ({ viewerLogin: async () => 'octocat' }));
vi.mock('@/lib/workspace/pull-request/attempts.actions', () => ({}));
vi.mock('@/lib/workspace/pull-request/replies.actions', () => ({}));
vi.mock('@/lib/workspace/pull-request/proof.actions', () => ({}));
vi.mock('@/lib/workspace/pull-request/pull-request.actions', () => ({}));
vi.mock('@/lib/workspace/shell/use-changes', () => ({ useFastChanges: () => {} }));
vi.mock('@/components/workspace/setup/use-grant-github', () => ({
  useGrantGithub: () => ({ grant: vi.fn(), pending: false }),
}));
vi.mock('@/lib/workspace/setup/setup.data', () => ({ loadContributeSetupState: async () => 'none' }));
vi.mock('@/lib/workspace/overview.data', async () => ({
  loadContribute: async () => (await import('@/lib/workspace/__fixtures__/contribute-views')).views.active,
}));
vi.mock('@/lib/workspace/pull-request/pull-request.data', async (original) => ({
  ...(await original<typeof import('@/lib/workspace/pull-request/pull-request.data')>()),
  ...pageData,
  loadTimelineSwitch: async () => null,
}));
vi.mock('@/lib/workspace/pull-request/attempt.data', async (original) => ({
  ...(await original<typeof import('@/lib/workspace/pull-request/attempt.data')>()),
  loadIssueAttempt,
  loadRepliesWaiting: async () => undefined,
  loadPrNotes: async () => undefined,
}));

const { PullRequestPageScreen } = await import('./page-screen');
const { answerOf } = await import('@/lib/workspace/__fixtures__/attempt-api');
const { decisionAttempts, followUp, followUpAttempts, followUpOf, followUpRun, ownAgentAttempt } = await import(
  '@/lib/workspace/__fixtures__/contribute-attempts'
);
const { nextForProof, nextForRun } = await import('@/lib/workspace/__fixtures__/needs-you');
const { prOnlyYouPage, prPage, prStages } = await import('@/lib/workspace/__fixtures__/pull-request');

import type { ContributeAttemptDetail } from '@/lib/workspace/contribute.types';
import type { PullRequestPage } from '@/lib/workspace/pull-request/pull-request-page.types';

/**
 * The page while a read of its attempt is lost: it draws, says less, and offers no press the whole page does not have.
 */

const REPLIES = 'ContributeAttemptReplies';
const RUNS = 'ContributeAttemptRuns';
const TERMS = 'ContributeAttemptTerms';
const LOST = [[REPLIES], [RUNS], [TERMS], [REPLIES, RUNS, TERMS]];

const proof = nextForProof.cannot;
const FIRSTS: Record<string, ContributeAttemptDetail> = {
  'a stop to try again': decisionAttempts.ranOut,
  'a no-go to work on anyway': decisionAttempts.noGo,
  'a pull request with runs': nextForRun,
  'a run under way': followUpAttempts.underWay,
  'autopilot about to submit': followUpAttempts.pendingAutosubmit,
  'a proof to check': nextForProof.review,
  "a proof the agent couldn't give": proof,
  'a fix the proof found broken': nextForProof.fixBroken,
  'a proof the agent holds': nextForProof.working,
  'a posted proof': nextForProof.posted,
  'a proof that waits for a run': { ...proof, followUps: { ...followUpAttempts.underWay.followUps } as never },
  'a broken fix in a repo that said no': {
    ...nextForProof.fixBroken,
    needsYou: {
      since: '2026-10-28T04:00:00.000Z',
      signals: [
        ...(nextForProof.fixBroken.needsYou?.signals ?? []),
        { kind: 'REPO_OUT', at: '2026-10-28T07:00:00.000Z', detail: 'closed_no_ai' },
      ],
    },
  },
  'a broken fix made with Learn': { ...nextForProof.fixBroken, mode: 'LEARN' },
  "a broken fix of the user's own agent": { ...nextForProof.fixBroken, runner: 'MCP', mode: 'FIX' },
  "a change of the user's own agent": { ...ownAgentAttempt, mode: 'LEARN' },
};
const PAGES: PullRequestPage[] = [
  prStages.walkthrough,
  prStages.approve,
  prStages.open,
  prOnlyYouPage('bot_blocked'),
  prPage({ box: 'STOPPED' }),
  prPage({ box: 'STOPPED', number: 58, stoppedAtLimit: true }),
];

/** The page's text and the presses it offers: every button and form field that is not off. */
async function draw(
  first: ContributeAttemptDetail,
  page: PullRequestPage,
  lost: string[] = [],
  failing: string[] = [],
  run?: ContributeAttemptDetail,
) {
  const answer = (document: DocumentNode, { id }: { id: string }) => {
    const attempt = id === run?.attemptId ? run : first;
    const [operation] = document.definitions;
    const name = 'name' in operation ? operation.name?.value : undefined;
    if (name && lost.includes(name)) throw new Error('GraphQL error! 502: Bad Gateway');
    return answerOf(document, attempt, name === 'ContributeAttempt' ? [] : failing);
  };
  api.graphqlDirectPartial.mockImplementation(async (document, variables) => answer(document, variables));
  api.graphqlDirect.mockImplementation(async (document, variables) => answer(document, variables).data);
  loadIssueAttempt.mockResolvedValue({ attemptId: first.attemptId, repo: 'acme/widgets', number: 42, earlier: [] });
  pageData.loadPullRequestPage.mockResolvedValue(page);
  pageData.loadBlockedWalkthroughs.mockResolvedValue(
    new Map([[first.attemptId, { reason: 'A question is unclear.' }]]),
  );
  const element = await PullRequestPageScreen({
    params: Promise.resolve({ owner: 'acme', repo: 'widgets', issue: '42', runId: run?.attemptId }),
    searchParams: Promise.resolve({}),
    takeDown: async () => null,
  });
  const body = new DOMParser().parseFromString(renderToStaticMarkup(element as ReactElement), 'text/html').body;
  const presses = [...body.querySelectorAll('button, input, textarea, select')]
    .filter((control) => !control.hasAttribute('disabled'))
    .map(
      (control) => `${control.tagName} ${control.getAttribute('aria-label') ?? control.textContent?.replace('⏎', '')}`,
    );
  return { text: body.textContent ?? '', presses: new Set(presses) };
}

const newOf = (presses: Set<string>, whole: Set<string>) => [...presses].filter((press) => !whole.has(press));

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.useFakeTimers({ now: new Date('2026-10-28T12:00:00.000Z'), toFake: ['Date'] });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("the pull request's page while a read of its attempt is lost", () => {
  it.each(Object.entries(FIRSTS))('draws, and offers nothing new: %s', async (_name, first) => {
    for (const page of PAGES) {
      const whole = await draw(first, page);
      for (const lost of LOST) {
        const cut = await draw(first, page, lost);
        expect(cut.text).toContain(page.issueTitle);
        expect(newOf(cut.presses, whole.presses), `${page.box} without ${lost}`).toEqual([]);
      }
    }
  });

  it.each([
    'needsYou',
    'followUps',
    'followUps.history',
    'checkStatus',
    'round',
    'retry',
    'goNoGo',
    'proof',
    'openedBy',
  ])('offers nothing new when %s alone fails', async (field) => {
    for (const first of Object.values(FIRSTS)) {
      for (const page of [prOnlyYouPage('bot_blocked'), prPage({ box: 'STOPPED' }), prStages.walkthrough]) {
        const whole = await draw(first, page);
        expect(newOf((await draw(first, page, [], [field])).presses, whole.presses)).toEqual([]);
      }
    }
  });

  it("draws at a run's address, and moves only a run known to be another fix's", async () => {
    const first = nextForRun;
    const run = followUp({ followUpOf: { ...followUpOf, attemptId: first.attemptId }, round: followUpRun() });
    const page = prStages.open;
    for (const lost of [[], ...LOST]) expect((await draw(first, page, lost, [], run)).text).toContain(page.issueTitle);
    expect((await draw(first, page, [], ['followUpOf'], run)).text).toContain(page.issueTitle);

    const other = followUp({ followUpOf: { ...followUpOf, attemptId: 'A_OTHER' } });
    await expect(draw(first, page, [], [], other)).rejects.toThrow('NEXT_REDIRECT');
    await expect(draw(first, page, [RUNS], [], { ...other, kind: 'FIRST' })).rejects.toThrow('NEXT_REDIRECT');
  });

  it('offers "Prove it" only with the card it leads to, whatever was read', async () => {
    const blocked = prOnlyYouPage('bot_blocked');
    for (const [name, first] of Object.entries(FIRSTS)) {
      for (const lost of [[], ...LOST]) {
        const { text, presses } = await draw(first, blocked, lost);
        const card = /Proof needed|Check the proof|Posting failed/.test(text);
        expect(presses.has('BUTTON Prove it'), `${name} without ${lost}`).toBe(card);
        if (!presses.has('BUTTON Prove it') && !/capturing the proof|is posted|when the run is done/.test(text)) {
          expect(text).toContain('See it on GitHub');
        }
      }
    }
  });

  it('says where a proof under way or posted stands, and frees one only while it is read', async () => {
    const blocked = prOnlyYouPage('bot_blocked');
    const working = await draw(nextForProof.working, blocked);
    expect(working.presses).toContain('BUTTON Take it back');
    expect(working.text).not.toContain('A bot asks for proof');
    for (const lost of [RUNS, TERMS]) {
      const cut = await draw(nextForProof.working, blocked, [lost]);
      expect(cut.presses).not.toContain('BUTTON Take it back');
      // The ask is read with the terms: without them, only that the bot blocks is known.
      expect(cut.text).toContain(lost === TERMS ? 'A bot blocks the merge' : 'A bot asks for proof');
    }
    const posted = await draw(nextForProof.posted, blocked);
    expect(posted.text).toContain('The proof is posted');
    expect(posted.text).not.toContain('A bot asks for proof');
    // The bot's word is not read: it may have blocked again, so nothing says it has yet to read the proof.
    const unread = await draw(nextForProof.posted, blocked, [], ['needsYou']);
    expect(unread.text).toContain('A bot blocks the merge');
    expect(unread.text).not.toContain('reads it again');
  });

  it('says who may be on the issue and why a change waits, and neither once its read is lost', async () => {
    const stopped = prPage({ box: 'STOPPED', number: null });
    expect((await draw(decisionAttempts.noGo, stopped)).text).toContain('@mira-k may be working on this issue.');
    const held = { ...ownAgentAttempt, reviewReason: 'own_agent' };
    const waits = 'autopilot sends only what the hosted agent makes';
    expect((await draw(held, prStages.approve)).text).toContain(waits);
    for (const lost of [[RUNS], [RUNS, TERMS]]) {
      expect((await draw(decisionAttempts.noGo, stopped, lost)).text).not.toContain('may be working');
    }
    expect((await draw(held, prStages.approve, [TERMS])).text).not.toContain(waits);
  });

  it('takes the presses that need the lost read off the page', async () => {
    const stopped = prPage({ box: 'STOPPED' });
    expect((await draw(decisionAttempts.ranOut, stopped)).presses).toContain('BUTTON Try again');
    expect((await draw(decisionAttempts.ranOut, stopped, [RUNS])).presses).not.toContain('BUTTON Try again');

    const blocked = prOnlyYouPage('bot_blocked');
    expect((await draw(proof, blocked, [REPLIES])).presses).toContain('BUTTON Post the reply');
    for (const lost of [RUNS, TERMS]) {
      expect((await draw(proof, blocked, [lost])).presses).not.toContain('BUTTON Post the reply');
    }
  });
});
