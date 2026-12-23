import type { ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const read = vi.hoisted(() => ({ gate: vi.fn(), pageOf: vi.fn() }));
const data = vi.hoisted(() => ({ loadPullRequestApproval: vi.fn(), loadFlaggedFiles: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('./approve-view', () => ({ ApproveView: () => null }));
vi.mock('./page-read', () => ({ ...read, pagePathOf: () => '/x', paramOf: () => null, Unavailable: () => null }));
vi.mock('@/lib/workspace/pull-request/pull-request.data', () => ({ ...data, pullRequestRefOf: () => ({}) }));

const { ApprovePageScreen } = await import('./approve-page');
const { detail } = await import('@/lib/workspace/__fixtures__/contribute-attempts');
const { prApprovals, prFlaggedLockfile } = await import('@/lib/workspace/__fixtures__/pull-request');

const rule = { hard: true, source: 'a check', types: null, scopes: null, requireScope: false, pattern: null };

type Lines = { held: boolean; reason: string | null; titleRule: unknown; coAuthor: string | null };

/** What the page hands Approve from the attempt's own read. */
async function linesOf(patch: Parameters<typeof detail>[0]): Promise<Lines> {
  const first = detail({ attemptId: 'A_1', kind: 'FIRST', ...patch });
  read.pageOf.mockResolvedValue({ kind: 'page', first, base: '/base', repo: 'acme/widgets', issue: 42 });
  const page = (await ApprovePageScreen({
    params: Promise.resolve({ owner: 'acme', repo: 'widgets', issue: '42' }),
    searchParams: Promise.resolve({}),
  })) as ReactElement<{ children: [unknown, ReactElement<{ children: ReactElement<Lines> }>] }>;
  return page.props.children[1].props.children.props;
}

beforeEach(() => {
  read.gate.mockResolvedValue({});
  data.loadPullRequestApproval.mockResolvedValue(prApprovals.send);
  data.loadFlaggedFiles.mockResolvedValue(null);
});

describe("Approve's lines from the attempt", () => {
  it('hands the reason, the title rule and the co-author line', async () => {
    const lines = await linesOf({
      reviewReason: 'no_email',
      prCoAuthored: true,
      conventions: { title: rule, cla: null } as never,
    });
    expect(lines.reason).toContain('no email address');
    expect(lines.titleRule).toEqual(rule);
    expect(lines.coAuthor).toContain('names gitranks');
  });

  it('says the flagged files once: in the card with their list, else as the reason', async () => {
    const held = { reviewReason: 'flagged_files', reviewReasonSource: 'package-lock.json' };
    expect((await linesOf(held)).reason).toContain('package-lock.json');
    data.loadFlaggedFiles.mockResolvedValue(prFlaggedLockfile);
    expect(await linesOf(held)).toMatchObject({ held: true, reason: null });
  });

  it('says none of them when that read was lost', async () => {
    const lost = {
      reviewReason: undefined,
      newcomersLabel: undefined,
      prCoAuthored: undefined,
      conventions: undefined,
    };
    const lines = await linesOf(lost);
    expect(lines.reason).toBeNull();
    expect(lines.titleRule ?? null).toBeNull();
    expect(lines.coAuthor).toBeNull();
  });
});
