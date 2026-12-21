import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, viewerLogin } = vi.hoisted(() => ({ graphqlDirect: vi.fn(), viewerLogin: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));
vi.mock('@/lib/auth/viewer', () => ({ viewerLogin }));
vi.mock('./issues.data', () => ({ loadLearnFixes: vi.fn() }));

const { setLearnIssuesEmailAction } = await import('./issues.actions');
const { SetLearnIssuesEmailDocument } = await import('./graphql/issues.generated');

const as = { source: 'client', githubLogin: 'octocat' };
const email = { newIssues: true, newIssuesCover: 'LEARNED' };

beforeEach(() => {
  graphqlDirect.mockReset().mockResolvedValue({ setLearnIssuesEmail: email });
  viewerLogin.mockReset().mockResolvedValue('octocat');
});

describe('"A new issue for you"', () => {
  it("turns on with the list it covers, and off with none, as the session's user", async () => {
    expect(await setLearnIssuesEmailAction(true, 'LEARNED')).toEqual({ ok: true, data: email });
    expect(graphqlDirect).toHaveBeenLastCalledWith(SetLearnIssuesEmailDocument, { on: true, cover: 'LEARNED' }, as);
    await setLearnIssuesEmailAction(false, 'LEARNED');
    expect(graphqlDirect).toHaveBeenLastCalledWith(SetLearnIssuesEmailDocument, { on: false, cover: null }, as);
  });

  it('refuses another shape and a signed-out person without asking', async () => {
    for (const [on, cover] of [
      ['yes', 'LEARNED'],
      [true, 'ALL'],
      [true, null],
    ]) {
      expect(await setLearnIssuesEmailAction(on, cover)).toEqual({ ok: false, error: 'INVALID' });
    }
    viewerLogin.mockResolvedValueOnce(undefined);
    expect(await setLearnIssuesEmailAction(true, 'LEARNED')).toEqual({ ok: false, error: 'SIGNED_OUT' });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('has no data where Learn is not open to the person, and passes on a refusal', async () => {
    graphqlDirect.mockResolvedValueOnce({ setLearnIssuesEmail: null });
    expect(await setLearnIssuesEmailAction(true, 'FOR_YOU')).toEqual({ ok: true, data: null });
    graphqlDirect.mockRejectedValueOnce(
      new Error(JSON.stringify([{ message: 'no', extensions: { code: 'CONFLICT' } }])),
    );
    expect(await setLearnIssuesEmailAction(true, 'FOR_YOU')).toEqual({ ok: false, error: 'CONFLICT' });
  });
});
