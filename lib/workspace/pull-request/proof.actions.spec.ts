import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, auth } = vi.hoisted(() => ({ graphqlDirect: vi.fn(), auth: vi.fn() }));
vi.mock('server-only', () => ({}));
// A server action's cache expiry needs a request; the actions are called here without one.
vi.mock('next/cache', async (load) => ({ ...(await load<typeof import('next/cache')>()), revalidateTag: vi.fn() }));
vi.mock('@/auth', () => ({ auth }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const actions = {
  ...(await import('./proof.actions')),
};

describe('the proof actions', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    auth.mockReset();
    auth.mockResolvedValue({ user: { githubLogin: 'octocat' }, expires: '2099-01-01' });
  });

  const session = { id: 'PF_1', state: 'POSTING', round: 1 };

  it('posts nothing until the user ticked that nothing private is left', async () => {
    expect(await actions.approveContributeProof('PF_1', false)).toMatchObject({ ok: false, error: 'INVALID' });
    expect(graphqlDirect).not.toHaveBeenCalled();

    graphqlDirect.mockResolvedValue({ approveContributeProof: session });
    expect(await actions.approveContributeProof('PF_1', true)).toEqual({
      ok: true,
      data: { id: 'PF_1', state: 'POSTING' },
    });
    expect(graphqlDirect.mock.calls[0][1]).toEqual({ id: 'PF_1', checked: true });
  });

  it('sends a note back trimmed, never an empty or a long one', async () => {
    expect(await actions.sendBackContributeProof('PF_1', '   ')).toMatchObject({ ok: false, error: 'INVALID' });
    expect(await actions.sendBackContributeProof('PF_1', 'x'.repeat(2_001))).toMatchObject({
      ok: false,
      error: 'INVALID',
    });
    expect(graphqlDirect).not.toHaveBeenCalled();

    graphqlDirect.mockResolvedValue({ sendBackContributeProof: { ...session, state: 'WAITING' } });
    await actions.sendBackContributeProof('PF_1', '  Capture the log too  ');
    expect(graphqlDirect.mock.calls[0][1]).toEqual({ id: 'PF_1', note: 'Capture the log too' });
  });

  it('posts a reply trimmed, never an empty or a long one', async () => {
    expect(await actions.postContributeProofReply('PF_1', '')).toMatchObject({ ok: false, error: 'INVALID' });
    expect(await actions.postContributeProofReply('PF_1', 'x'.repeat(4_001))).toMatchObject({
      ok: false,
      error: 'INVALID',
    });
    expect(graphqlDirect).not.toHaveBeenCalled();

    graphqlDirect.mockResolvedValue({ postContributeProofReply: session });
    await actions.postContributeProofReply('PF_1', ' Thanks. ');
    expect(graphqlDirect.mock.calls[0][1]).toEqual({ id: 'PF_1', text: 'Thanks.' });
  });
});
