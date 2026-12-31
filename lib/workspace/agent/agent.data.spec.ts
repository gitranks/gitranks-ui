import { describe, expect, it, vi } from 'vitest';

const { graphqlDirect, auth } = vi.hoisted(() => ({ graphqlDirect: vi.fn(), auth: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@/auth', () => ({ auth }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const { ownAgentOf } = await import('./agent.data');

describe('ownAgentOf', () => {
  const token = (id: string) => ({ id, name: id, last4: 'abcd', createdAt: '', lastUsedAt: null, learnListed: true });

  it("takes each connection's kind, its product and where its agent goes back from their own read, and says whether agents sign in", () => {
    const agent = ownAgentOf(
      {
        contributor: { paths: { hosted: false, mcp: true } },
        mcpTokens: [token('T_1'), { ...token('T_2'), last4: null }],
      },
      [
        {
          id: 'T_2',
          kind: 'OAUTH',
          audience: 'BUILD',
          serverName: 'GitRanks Build',
          clientWhere: { kind: 'LOOPBACK', label: 'this computer' },
        },
      ],
      true,
    );
    expect(agent?.tokens).toEqual([
      token('T_1'),
      {
        ...token('T_2'),
        last4: null,
        kind: 'OAUTH',
        audience: 'BUILD',
        serverName: 'GitRanks Build',
        clientWhere: { kind: 'LOOPBACK', label: 'this computer' },
      },
    ]);
    expect(agent?.signIn).toBe(true);
  });

  it('keeps the list as tokens when the kinds are not answered, and is undefined without a list', () => {
    expect(ownAgentOf({ contributor: null, mcpTokens: [token('T_1')] }, undefined)).toEqual({
      paths: { hosted: false, mcp: true },
      tokens: [token('T_1')],
      signIn: false,
    });
    expect(ownAgentOf(null)).toBeUndefined();
  });
});
