import type { ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const data = vi.hoisted(() => ({
  viewerLogin: vi.fn(),
  loadContribute: vi.fn(),
  loadContributeSetup: vi.fn(),
  loadContributeSetupState: vi.fn(async () => 'none'),
  loadIssueAttempt: vi.fn(),
  loadAttempt: vi.fn(),
  loadRepliesWaiting: vi.fn(),
  loadPrNotes: vi.fn(),
}));
const prData = vi.hoisted(() => ({
  loadPullRequestPage: vi.fn(),
  loadTimelineSwitch: vi.fn(),
  loadBlockedWalkthroughs: vi.fn(),
  loadPullRequestApproval: vi.fn(),
  loadFlaggedFiles: vi.fn(),
  loadOwnOpened: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({
  redirect: (to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  },
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));
vi.mock('@/lib/workspace/overview.data', () => data);
vi.mock('@/lib/workspace/setup/setup.data', () => data);
vi.mock('@/lib/workspace/pull-request/attempt.data', () => data);
vi.mock('@/lib/auth/viewer', () => ({ viewerLogin: data.viewerLogin }));
vi.mock('@/lib/workspace/pull-request/pull-request.data', async (original) => ({
  ...(await original<typeof import('@/lib/workspace/pull-request/pull-request.data')>()),
  ...prData,
}));
vi.mock('./page-view', () => ({ PullRequestPageView: () => null }));
vi.mock('./approve-view', () => ({ ApproveView: () => null }));
vi.mock('./proof-section', () => ({ ProofSection: () => null }));
vi.mock('./pr-notes', () => ({ PrNotesPanel: () => null }));
/** Learn's part of the page, as a route hands it. */
const takeDown = vi.fn();
vi.mock('@/components/workspace/shell/workspace-sign-in', () => ({ WorkspaceSignIn: () => null }));

const { PullRequestPageScreen } = await import('./page-screen');
const { PullRequestPageView } = await import('./page-view');
const { OwnOpenedPage } = await import('./own-opened-page');
const { WorkspaceSignIn } = await import('@/components/workspace/shell/workspace-sign-in');
const { views } = await import('@/lib/workspace/__fixtures__/contribute-views');
const { detail, pullRequest } = await import('@/lib/workspace/__fixtures__/contribute-attempts');
const { prApprovals, prFlaggedLockfile, prOnlyYouPage, prPage } = await import(
  '@/lib/workspace/__fixtures__/pull-request'
);

type ViewProps = {
  page: { box: string };
  walkthroughBlocked: { reason: string | null } | null;
  ops: {
    walkthroughSendBack: string;
    attemptId: string;
    timeline: { nameWithOwner: string; number: number; shown: boolean } | null;
    failedReplies: { runId: string; draftIds: string[] } | null;
  };
  warnings: { retryReplies: { text: string; link?: { url: string } } | null };
  maintainers: ReactElement<{ notes: unknown }> | null;
  takeDown: ReactElement | null;
  approve: ReactElement<ApproveLines> | null;
};

/** What the page hands Approve from the attempt's own read. */
type ApproveLines = {
  held: boolean;
  reason: string | null;
  titleRule: unknown;
  coAuthor: string | null;
  resume: string | null;
  approvePath: string;
  result: unknown;
};

/** A person with neither sign, a token waiting for its agent. */
const NO_SIGN = {
  ...views.midSetup,
  contributor: { ...views.midSetup.contributor, contributeOnboardedAt: null, learnOnboardedAt: null },
};

const open = (params: Record<string, string> = {}, query: Record<string, string> = {}) =>
  PullRequestPageScreen({
    params: Promise.resolve({ owner: 'acme', repo: 'widgets', issue: '42', ...params }),
    searchParams: Promise.resolve(query),
    takeDown,
  }) as Promise<ReactElement<ViewProps> | null>;

const FIRST = detail({ attemptId: 'A_1', kind: 'FIRST', mode: 'LEARN', nameWithOwner: 'acme/widgets', number: 42 });

beforeEach(() => {
  for (const mock of [...Object.values(data), ...Object.values(prData)]) mock.mockReset();
  data.viewerLogin.mockResolvedValue('octocat');
  data.loadContribute.mockResolvedValue(views.active);
  data.loadIssueAttempt.mockResolvedValue({ attemptId: 'A_1', repo: 'acme/widgets', number: 42, earlier: [] });
  data.loadAttempt.mockResolvedValue(FIRST);
  prData.loadPullRequestPage.mockResolvedValue(prPage({ attemptId: 'A_1', repo: 'acme/widgets', issueNumber: 42 }));
  prData.loadTimelineSwitch.mockResolvedValue(null);
  data.loadPrNotes.mockResolvedValue(undefined);
  takeDown.mockReset().mockResolvedValue(null);
  prData.loadBlockedWalkthroughs.mockResolvedValue(null);
  prData.loadPullRequestApproval.mockResolvedValue(prApprovals.send);
  prData.loadFlaggedFiles.mockResolvedValue(null);
});

describe("the pull request's page, by its address", () => {
  it('asks a visitor without a session to sign in, the link their agent handed them', async () => {
    data.viewerLogin.mockResolvedValue(null);
    const page = await open();
    expect(page?.type).toBe(WorkspaceSignIn);
    expect(data.loadIssueAttempt).not.toHaveBeenCalled();
  });

  it("draws the short page of a pull request the person's own agent opened, and asks for nothing to act on", async () => {
    const own = { ...FIRST, mode: 'FIX' as const, openedBy: 'AGENT' as const, pullRequest: pullRequest({}) };
    data.loadAttempt.mockResolvedValue(own);
    const waits = { needs: 'A check fails', say: 'resolve my pull requests' };
    prData.loadOwnOpened.mockResolvedValue({ opened: new Map([['A_1', waits]]), complete: true });
    const page = await open();
    expect(page?.type).toBe(OwnOpenedPage);
    expect(page?.props).toMatchObject({ repo: 'acme/widgets', issue: 42, waits, complete: true, stopped: false });
    expect(prData.loadTimelineSwitch).not.toHaveBeenCalled();
    // Not read: the page is told so, never that nothing waits.
    prData.loadOwnOpened.mockResolvedValue(null);
    expect((await open())?.props).toMatchObject({ waits: null, complete: false });
    prData.loadPullRequestPage.mockResolvedValue(prPage({ box: 'STOPPED' }));
    expect((await open())?.props).toMatchObject({ stopped: true });
    // Whether a maintainer stopped it was not read: what it needs is then not said.
    prData.loadOwnOpened.mockResolvedValue({ opened: new Map([['A_1', waits]]), complete: true });
    prData.loadPullRequestPage.mockResolvedValue(undefined);
    expect((await open())?.props).toMatchObject({ waits: null, complete: false, stopped: false });
  });

  it('says above it that it is an earlier attempt, with the way to the latest', async () => {
    data.loadIssueAttempt.mockResolvedValue({
      attemptId: 'A_2',
      repo: 'acme/widgets',
      number: 42,
      earlier: [{ attemptId: 'A_1' }],
    });
    data.loadAttempt.mockResolvedValue({ ...FIRST, openedBy: 'AGENT' as const, pullRequest: pullRequest({}) });
    prData.loadOwnOpened.mockResolvedValue(null);
    const page = (await open({ attemptId: 'A_1' })) as unknown as ReactElement<{ children: ReactElement[] }>;
    const [line, short] = page.props.children;
    expect(line.props).toHaveProperty('data-earlier');
    expect(short.type).toBe(OwnOpenedPage);
  });

  it("sends a person with neither sign to /contribute, or to Learn's onboarding with the way back to this page", async () => {
    data.loadContribute.mockResolvedValue(NO_SIGN);
    await expect(open()).rejects.toThrow(/NEXT_REDIRECT \/contribute$/);
    await expect(open({}, { from: 'learn' })).rejects.toThrow(
      `NEXT_REDIRECT /learn/setup?back=${encodeURIComponent('/my/pull-requests/acme/widgets/42?from=learn')}`,
    );
    await expect(open({ attemptId: 'A_0', runId: 'R_1' }, { from: 'learn' })).rejects.toThrow(
      `NEXT_REDIRECT /learn/setup?back=${encodeURIComponent('/my/pull-requests/acme/widgets/42/earlier/A_0/runs/R_1?from=learn')}`,
    );
  });

  it('opens for a person with the Learn sign only: a fix made with Learn has its page too', async () => {
    data.loadContribute.mockResolvedValue({
      ...NO_SIGN,
      contributor: { ...NO_SIGN.contributor, learnOnboardedAt: '2026-11-25T09:00:00.000Z' },
    });
    expect((await open())?.type).toBe(PullRequestPageView);
  });

  it("is a 404 for an issue that is not the person's, and says so when the API does not answer", async () => {
    data.loadIssueAttempt.mockResolvedValue(null);
    await expect(open()).rejects.toThrow('NEXT_NOT_FOUND');
    data.loadIssueAttempt.mockResolvedValue({ attemptId: 'A_1', repo: 'acme/widgets', number: 42, earlier: [] });
    prData.loadPullRequestPage.mockResolvedValue(undefined);
    expect((await open())?.type).not.toBe(PullRequestPageView);
  });

  it('moves a renamed repository to its current address, with the query it came with', async () => {
    data.loadIssueAttempt.mockResolvedValue({ attemptId: 'A_1', repo: 'acme/gadgets', number: 42, earlier: [] });
    await expect(open({}, { session: 'next' })).rejects.toThrow(
      'NEXT_REDIRECT /my/pull-requests/acme/gadgets/42?session=next',
    );
  });

  it('says that the organization refused the replies, while that is known', async () => {
    const failed = { prId: 'PR_1', attemptId: 'R_1', state: 'FAILED', asComment: false };
    data.loadRepliesWaiting.mockResolvedValue([
      { ...failed, draftId: 'D_1', lastError: { reason: 'org_restricted', note: '', at: '' } },
    ]);
    prData.loadPullRequestPage.mockResolvedValue(prOnlyYouPage('replies_failed'));
    const pullRequest = { prId: 'PR_1' } as never;
    const blocked = { org: 'acme', since: '', lastRefusedAt: '' };
    data.loadAttempt.mockResolvedValue({ ...FIRST, pullRequest, threadRepliesBlocked: blocked });
    const page = await open();
    expect(page?.props.ops.failedReplies).toEqual({ runId: 'R_1', draftIds: ['D_1'] });
    expect(page?.props.warnings.retryReplies?.text).toContain('acme refused GitRanks’ replies in review threads.');
    expect(page?.props.warnings.retryReplies?.link?.url).toMatch(/^https:\/\/github\.com\/settings\//);
    // The replies' own read was lost: the presses stay, and nothing is said.
    data.loadAttempt.mockResolvedValue({ ...FIRST, pullRequest, threadRepliesBlocked: undefined });
    expect((await open())?.props.warnings.retryReplies).toBeNull();
  });

  it('draws the page from its read', async () => {
    const page = await open();
    expect(page?.type).toBe(PullRequestPageView);
    expect(page?.props.walkthroughBlocked).toBeNull();
    // Not a walkthrough that waits: the stopped walkthroughs are not read.
    prData.loadPullRequestPage.mockResolvedValue(prPage({ box: 'APPROVE' }));
    await open();
    expect(prData.loadBlockedWalkthroughs).toHaveBeenCalledTimes(1);
  });

  it('says a walkthrough that waits for another pass, with the send-back to the fix itself', async () => {
    prData.loadBlockedWalkthroughs.mockResolvedValue(new Map([['A_1', { reason: 'A question is unclear.' }]]));
    data.loadAttempt.mockResolvedValue({ ...FIRST, sendBacksLeft: 2 });
    const page = await open();
    expect(page?.props.walkthroughBlocked).toEqual({ reason: 'A question is unclear.' });
    expect(page?.props.ops).toMatchObject({ attemptId: 'A_1', walkthroughSendBack: 'yes' });
    // No send-back left: the box says so, without the button.
    data.loadAttempt.mockResolvedValue({ ...FIRST, sendBacksLeft: 0 });
    expect((await open())?.props.ops.walkthroughSendBack).toBe('none-left');
    // The read failed: the page as its own read says.
    prData.loadBlockedWalkthroughs.mockResolvedValue(null);
    expect((await open())?.props.walkthroughBlocked).toBeNull();
  });

  it("keeps today's actions on an open pull request: the public page's switch, the notes, the take-down", async () => {
    prData.loadPullRequestPage.mockResolvedValue(
      prPage({ attemptId: 'A_1', made: 'LEARN', repo: 'acme/widgets', issueNumber: 42, number: 57, box: 'OPEN' }),
    );
    data.loadAttempt.mockResolvedValue({ ...FIRST, pullRequest: { prId: 'PR_1', number: 57 } });
    prData.loadTimelineSwitch.mockResolvedValue({ shown: false });
    const notes = { stopped: null, notes: [{ feedbackId: 'F_1', login: 'mona', hidden: false }] };
    data.loadPrNotes.mockResolvedValue(notes);
    const down = <p data-down="" />;
    takeDown.mockResolvedValue(down);
    const page = await open();
    // Hidden by the person: the switch stays, to show it again.
    expect(page?.props.ops.timeline).toEqual({ nameWithOwner: 'acme/widgets', number: 57, shown: false });
    expect(prData.loadTimelineSwitch).toHaveBeenCalledWith('A_1');
    expect(page?.props.maintainers?.props.notes).toBe(notes);
    expect(page?.props.takeDown).toBe(down);
    expect(takeDown).toHaveBeenCalledWith('A_1');

    // A walkthrough already down, no notes, no switch: none of them.
    takeDown.mockResolvedValue(null);
    data.loadPrNotes.mockResolvedValue({ stopped: null, notes: [] });
    prData.loadTimelineSwitch.mockResolvedValue(null);
    const quiet = await open();
    expect(quiet?.props).toMatchObject({ maintainers: null, takeDown: null, ops: { timeline: null } });
  });

  it('draws the page without a part whose read is slow', async () => {
    vi.useFakeTimers();
    try {
      prData.loadPullRequestPage.mockResolvedValue(
        prPage({ attemptId: 'A_1', made: 'LEARN', repo: 'acme/widgets', issueNumber: 42, number: 57, box: 'OPEN' }),
      );
      data.loadAttempt.mockResolvedValue({ ...FIRST, pullRequest: { prId: 'PR_1', number: 57 } });
      data.loadPrNotes.mockReturnValue(new Promise(() => {}));
      takeDown.mockReturnValue(new Promise(() => {}));
      const pending = open();
      await vi.advanceTimersByTimeAsync(2500);
      const page = await pending;
      expect(page?.type).toBe(PullRequestPageView);
      expect(page?.props).toMatchObject({ maintainers: null, takeDown: null });
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('Approve, on the page while the newest fix waits for it', () => {
  const rule = { hard: true, source: 'a check', types: null, scopes: null, requireScope: false, pattern: null };

  async function approveOf(patch: Parameters<typeof detail>[0] = {}, query: Record<string, string> = {}) {
    prData.loadPullRequestPage.mockResolvedValue(
      prPage({ attemptId: 'A_1', repo: 'acme/widgets', issueNumber: 42, box: 'APPROVE' }),
    );
    data.loadAttempt.mockResolvedValue(detail({ attemptId: 'A_1', kind: 'FIRST', ...patch }));
    return (await open({}, query))?.props.approve?.props ?? null;
  }

  it('draws Approve in the box’s place, with the agent’s result and the way back from GitHub', async () => {
    const lines = await approveOf({}, { resume: 'n_1' });
    expect(lines).toMatchObject({ resume: 'n_1', approvePath: '/my/pull-requests/acme/widgets/42' });
    expect(lines?.result).toMatchObject({ risk: 'LOW' });
  });

  it('hands the reason, the title rule and the co-author line', async () => {
    const lines = await approveOf({
      reviewReason: 'no_email',
      prCoAuthored: true,
      conventions: { title: rule, cla: null } as never,
    });
    expect(lines?.reason).toContain('no email address');
    expect(lines?.titleRule).toEqual(rule);
    expect(lines?.coAuthor).toContain('names gitranks');
  });

  it('says why a send came back, before the rest', async () => {
    const lines = await approveOf({
      state: 'REVIEW',
      submit: { lastError: { note: 'GitHub refused the branch.' } } as never,
      events: undefined,
      reviewReason: 'no_email',
    });
    expect(lines?.reason).toMatch(/^GitHub refused the branch\. Nothing reached GitHub.*no email address/);
  });

  it('says the flagged files once: in the card with their list, else as the reason', async () => {
    const held = { reviewReason: 'flagged_files', reviewReasonSource: 'package-lock.json' };
    expect((await approveOf(held))?.reason).toContain('package-lock.json');
    prData.loadFlaggedFiles.mockResolvedValue(prFlaggedLockfile);
    expect(await approveOf(held)).toMatchObject({ held: true, reason: null });
  });

  it('says Approve did not load when its read is lost, and draws none for an older fix', async () => {
    prData.loadPullRequestApproval.mockResolvedValue(undefined);
    expect(await approveOf()).toEqual({ href: '/my/pull-requests/acme/widgets/42' });
    prData.loadPullRequestApproval.mockResolvedValue(prApprovals.send);
    prData.loadPullRequestPage.mockResolvedValue(prPage({ box: 'OPEN' }));
    expect((await open())?.props.approve).toBeNull();
    expect(prData.loadPullRequestApproval).toHaveBeenCalledTimes(1);
  });

  it('says none of the lines when the attempt’s own read of them was lost', async () => {
    const lines = await approveOf({
      reviewReason: undefined,
      newcomersLabel: undefined,
      prCoAuthored: undefined,
      conventions: undefined,
    });
    expect(lines?.reason).toBeNull();
    expect(lines?.titleRule ?? null).toBeNull();
    expect(lines?.coAuthor).toBeNull();
  });
});
