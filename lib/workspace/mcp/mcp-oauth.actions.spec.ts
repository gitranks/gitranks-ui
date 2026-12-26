import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, auth, currentSessionToken } = vi.hoisted(() => ({
  graphqlDirect: vi.fn(),
  auth: vi.fn(),
  currentSessionToken: vi.fn(async (): Promise<unknown> => null),
}));
vi.mock('server-only', () => ({}));
// A server action's cache expiry needs a request; the actions are called here without one.
vi.mock('next/cache', async (load) => ({ ...(await load<typeof import('next/cache')>()), revalidateTag: vi.fn() }));
vi.mock('@/auth', () => ({ auth }));
vi.mock('@/lib/auth/session-token', () => ({ currentSessionToken }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const actions = {
  ...(await import('@/lib/workspace/pull-request/attempts.actions')),
  ...(await import('./mcp-oauth.actions')),
};
const { CreateMcpTokenDocument } = await import('@/lib/workspace/graphql/agent.generated');
const {
  ApproveContributeOAuthDocument,
  ContributeAgentConnectedDocument,
  RevokeMcpTokenDocument,
  SendBackToAgentDocument,
} = await import('@/lib/workspace/graphql/agent.generated');

describe("the own agent's actions", () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });
  const as = { source: 'client', githubLogin: 'octocat' };

  it('creates a token under its trimmed name, and answers the token the API gave once', async () => {
    const created = {
      token: 'gr_x',
      mcpToken: { id: 'T_1', name: 'laptop', last4: 'x', createdAt: '', lastUsedAt: null },
    };
    graphqlDirect.mockResolvedValue({ createMcpToken: created });

    expect(await actions.createMcpToken('  laptop ')).toEqual({ ok: true, data: created });
    expect(graphqlDirect).toHaveBeenCalledWith(CreateMcpTokenDocument, { name: 'laptop' }, as);
  });

  it('refuses a blank or too long name before asking anything', async () => {
    expect(await actions.createMcpToken('  ')).toMatchObject({ ok: false, error: 'INVALID' });
    expect(await actions.createMcpToken('x'.repeat(41))).toMatchObject({ ok: false, error: 'INVALID' });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('revokes a token by its id', async () => {
    graphqlDirect.mockResolvedValue({ revokeMcpToken: true });
    expect(await actions.revokeMcpToken('T_1')).toEqual({ ok: true, data: true });
    expect(graphqlDirect).toHaveBeenCalledWith(RevokeMcpTokenDocument, { id: 'T_1' }, as);
  });

  it('sends a change back to the agent with the trimmed note, and refuses an empty one', async () => {
    graphqlDirect.mockResolvedValue({ sendBackToAgent: { attemptId: 'A_1', state: 'RUNNING' } });
    expect(await actions.sendBackToAgent('A_1', ' Add a test ')).toEqual({
      ok: true,
      data: { attemptId: 'A_1', state: 'RUNNING' },
    });
    expect(graphqlDirect).toHaveBeenCalledWith(SendBackToAgentDocument, { attemptId: 'A_1', note: 'Add a test' }, as);
    expect(await actions.sendBackToAgent('A_1', ' ')).toMatchObject({ ok: false, error: 'INVALID' });
  });
});

describe('readAgentConnected', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });
  const as = { source: 'client', githubLogin: 'octocat' };
  const answer = (onboardedAt: string | null, tokenUsedAt: string | null) => ({
    contributeAgentConnected: { onboardedAt, tokenUsedAt },
  });

  it('reads the onboarded stamp alone for a user not onboarded yet, in one read', async () => {
    graphqlDirect.mockResolvedValueOnce(answer('2026-10-28T12:00:00Z', null));

    expect(await actions.readAgentConnected({ tokenId: 'T_1', onboarded: false })).toEqual({ ok: true, data: true });
    expect(graphqlDirect).toHaveBeenCalledTimes(1);
    expect(graphqlDirect).toHaveBeenCalledWith(ContributeAgentConnectedDocument, {}, as);
  });

  it("answers not yet while the stamp is unset, whatever the token's use", async () => {
    graphqlDirect.mockResolvedValueOnce(answer(null, '2026-10-28T12:00:00Z'));

    expect(await actions.readAgentConnected({ tokenId: 'T_1', onboarded: false })).toEqual({ ok: true, data: false });
    expect(graphqlDirect).toHaveBeenCalledTimes(1);
  });

  it('answers not yet while Contribute is hidden', async () => {
    graphqlDirect.mockResolvedValueOnce({ contributeAgentConnected: null });
    expect(await actions.readAgentConnected({ tokenId: 'T_1', onboarded: false })).toEqual({ ok: true, data: false });
    graphqlDirect.mockResolvedValueOnce({ contributeAgentConnected: null });
    expect(await actions.readAgentConnected({ tokenId: 'T_1', onboarded: true })).toEqual({ ok: true, data: false });
  });

  it('answers a failed read as the error, so the page asks again on its next tick', async () => {
    graphqlDirect.mockRejectedValueOnce(new Error('[{"message":"Cannot query field \\"contributeAgentConnected\\""}]'));

    expect(await actions.readAgentConnected({ tokenId: 'T_1', onboarded: false })).toEqual({
      ok: false,
      error: 'NOT_AVAILABLE_YET',
    });
    expect(graphqlDirect).toHaveBeenCalledTimes(1);

    graphqlDirect.mockRejectedValueOnce(new Error('fetch failed'));
    expect(await actions.readAgentConnected({ tokenId: 'T_1', onboarded: true })).toMatchObject({ ok: false });
    expect(graphqlDirect).toHaveBeenCalledTimes(2);
  });

  it('sends no token id longer than the API takes, and answers not yet without a call', async () => {
    const long = `T_${'x'.repeat(63)}`;
    expect(await actions.readAgentConnected({ tokenId: long, onboarded: true })).toEqual({ ok: true, data: false });
    expect(
      await actions.readAgentConnected({ tokenId: long, onboarded: true, since: '2026-11-12T10:00:00.000Z' }),
    ).toEqual({ ok: true, data: false });
    expect(graphqlDirect).not.toHaveBeenCalled();

    // The longest the API takes is sent.
    const longest = `T_${'x'.repeat(62)}`;
    graphqlDirect.mockResolvedValueOnce(answer('2026-10-01T00:00:00Z', null));
    await actions.readAgentConnected({ tokenId: longest, onboarded: true });
    expect(graphqlDirect).toHaveBeenLastCalledWith(
      ContributeAgentConnectedDocument,
      { tokenId: longest, since: null },
      as,
    );
  });

  it('still reads the stamp with an over-long token id for a user not onboarded yet', async () => {
    graphqlDirect.mockResolvedValueOnce(answer('2026-11-12T10:01:00Z', null));
    expect(await actions.readAgentConnected({ tokenId: `T_${'x'.repeat(63)}`, onboarded: false })).toEqual({
      ok: true,
      data: true,
    });
    expect(graphqlDirect).toHaveBeenCalledWith(ContributeAgentConnectedDocument, {}, as);
  });

  it('takes an empty token id as none, and watches `since` instead', async () => {
    const since = '2026-11-12T10:00:00.000Z';
    graphqlDirect.mockResolvedValueOnce(answer('2026-10-01T00:00:00Z', null));
    await actions.readAgentConnected({ tokenId: '', onboarded: true, since });
    expect(graphqlDirect).toHaveBeenCalledWith(ContributeAgentConnectedDocument, { tokenId: null, since }, as);
  });

  it('waits for the new token to be used by a user onboarded already', async () => {
    graphqlDirect.mockResolvedValueOnce(answer('2026-10-01T00:00:00Z', null));
    expect(await actions.readAgentConnected({ tokenId: 'T_1', onboarded: true })).toEqual({ ok: true, data: false });
    graphqlDirect.mockResolvedValueOnce(answer('2026-10-01T00:00:00Z', '2026-10-28T12:00:00Z'));
    expect(await actions.readAgentConnected({ tokenId: 'T_1', onboarded: true })).toEqual({ ok: true, data: true });
    expect(graphqlDirect).toHaveBeenLastCalledWith(
      ContributeAgentConnectedDocument,
      { tokenId: 'T_1', since: null },
      as,
    );
  });

  it('asks nothing without a token or a time to watch', async () => {
    expect(await actions.readAgentConnected({ tokenId: null, onboarded: true })).toEqual({ ok: true, data: false });
    expect(await actions.readAgentConnected({ tokenId: null, onboarded: true, since: 'not a time' })).toEqual({
      ok: true,
      data: false,
    });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });

  it('takes an agent that signed in and was used since the page opened as connected, for a user onboarded already', async () => {
    const since = '2026-11-12T10:00:00.000Z';
    graphqlDirect.mockResolvedValueOnce(answer('2026-10-01T00:00:00Z', null));
    expect(await actions.readAgentConnected({ tokenId: null, onboarded: true, since })).toEqual({
      ok: true,
      data: false,
    });
    graphqlDirect.mockResolvedValueOnce(answer('2026-10-01T00:00:00Z', '2026-11-12T10:01:00.000Z'));
    expect(await actions.readAgentConnected({ tokenId: null, onboarded: true, since })).toEqual({
      ok: true,
      data: true,
    });
    expect(graphqlDirect).toHaveBeenLastCalledWith(ContributeAgentConnectedDocument, { tokenId: null, since }, as);
  });

  it('sends the token alone when the page watches one, never a time with it', async () => {
    graphqlDirect.mockResolvedValueOnce(answer('2026-10-01T00:00:00Z', null));
    await actions.readAgentConnected({ tokenId: 'T_1', onboarded: true, since: '2026-11-12T10:00:00.000Z' });
    expect(graphqlDirect).toHaveBeenCalledWith(ContributeAgentConnectedDocument, { tokenId: 'T_1', since: null }, as);
  });

  it('reads the onboarded stamp alone for an agent signing in for a user not onboarded yet', async () => {
    graphqlDirect.mockResolvedValueOnce(answer('2026-11-12T10:01:00Z', null));
    expect(
      await actions.readAgentConnected({ tokenId: null, onboarded: false, since: '2026-11-12T10:00:00.000Z' }),
    ).toEqual({ ok: true, data: true });
    expect(graphqlDirect).toHaveBeenCalledTimes(1);
    expect(graphqlDirect).toHaveBeenCalledWith(ContributeAgentConnectedDocument, {}, as);
  });
});

describe('approveContributeOAuth', () => {
  const REQUEST_ID = 'aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789-_abcde';
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  it("answers the agent's redirect when it is one the browser may go to", async () => {
    for (const redirectTo of [
      'http://127.0.0.1:53682/callback?code=c&state=s',
      'http://localhost:3000/cb?code=c',
      'https://claude.ai/api/mcp/auth_callback?code=c&state=s',
      'cursor://anysphere.cursor-mcp/oauth/callback?code=c',
    ]) {
      graphqlDirect.mockResolvedValueOnce({ approveContributeOAuth: { redirectTo } });
      expect(await actions.approveContributeOAuth(REQUEST_ID)).toEqual({ ok: true, data: { redirectTo } });
    }
    expect(graphqlDirect).toHaveBeenCalledWith(
      ApproveContributeOAuthDocument,
      { requestId: REQUEST_ID },
      { source: 'client', githubLogin: 'octocat' },
    );
  });

  it('says who the user is as GitHub did at the sign-in: the node id, and the email with whether it is verified', async () => {
    const allow = async (token: unknown) => {
      currentSessionToken.mockResolvedValueOnce(token);
      graphqlDirect.mockReset();
      graphqlDirect.mockResolvedValueOnce({ approveContributeOAuth: { redirectTo: 'https://claude.ai/cb' } });
      await actions.approveContributeOAuth(REQUEST_ID);
      return graphqlDirect.mock.calls[0][2];
    };
    const token = { githubLogin: 'octocat', githubNodeId: 'U_kgDOAAjmPw', email: 'Octo@example.com' };
    const as = { source: 'client', githubLogin: 'octocat' };
    expect(await allow({ ...token, verifiedEmail: 'octo@example.com' })).toEqual({
      ...as,
      accountGithubNodeId: 'U_kgDOAAjmPw',
      accountEmail: 'Octo@example.com',
      accountEmailVerified: true,
    });
    // An address GitHub did not mark verified is never called verified.
    expect(await allow(token)).toEqual({
      ...as,
      accountGithubNodeId: 'U_kgDOAAjmPw',
      accountEmail: 'Octo@example.com',
    });
    expect(await allow({ ...token, error: 'RefreshTokenError' })).toEqual(as);
  });

  it('never answers a script, a file or a web address over plain http', async () => {
    for (const redirectTo of [
      'javascript:alert(1)',
      'data:text/html,hi',
      'file:///etc/passwd',
      'http://evil.example/cb',
      'not a url',
    ]) {
      graphqlDirect.mockResolvedValueOnce({ approveContributeOAuth: { redirectTo } });
      expect(await actions.approveContributeOAuth(REQUEST_ID), redirectTo).toMatchObject({
        ok: false,
        error: 'FAILED',
      });
    }
  });

  it("says Contribute isn't open for the account when Allow is refused for the preview", async () => {
    for (const code of ['FORBIDDEN', 'NOT_FOUND']) {
      graphqlDirect.mockRejectedValueOnce(
        new Error(JSON.stringify([{ message: 'Contribute is in preview', extensions: { code } }])),
      );
      expect(await actions.approveContributeOAuth(REQUEST_ID), code).toEqual({
        ok: false,
        error: 'NOT_FOUND',
        message: "Contribute isn't open for your account yet.",
      });
    }
  });

  it('is EXPIRED for an expired sign-in, and for an id the server could not have made, without asking', async () => {
    graphqlDirect.mockRejectedValueOnce(new Error(JSON.stringify([{ extensions: { code: 'EXPIRED' } }])));
    expect(await actions.approveContributeOAuth(REQUEST_ID)).toEqual({ ok: false, error: 'EXPIRED' });
    graphqlDirect.mockClear();
    expect(await actions.approveContributeOAuth('../x')).toEqual({ ok: false, error: 'EXPIRED' });
    expect(graphqlDirect).not.toHaveBeenCalled();
  });
});
