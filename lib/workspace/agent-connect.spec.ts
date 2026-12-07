import { describe, expect, it, vi } from 'vitest';

import { agentConnectedOf, replaceToken, unusedTokenOf } from './agent-connect';
import { mcpToken } from '@/lib/contribute/__fixtures__/contribute-views';

/** A made-up token of the real shape: `gr_` and 43 base62 characters. */
const TOKEN = 'gr_3Fh7Lk2Qw9Zx4Cv8Bn1Mt6Ry0Pu5Ja2Sd7Gf4Hk9LeW';

describe('agentConnectedOf', () => {
  it("takes the onboarded stamp for a user who was not onboarded, whatever the token's own use", () => {
    expect(agentConnectedOf({ onboardedBefore: false, onboardedAt: '2026-10-28T12:00:00Z', tokenUsedAt: null })).toBe(
      true,
    );
    expect(agentConnectedOf({ onboardedBefore: false, onboardedAt: null, tokenUsedAt: undefined })).toBe(false);
  });

  it('never takes token use for a user who was not onboarded: a sign-in is used at Allow, before the first call', () => {
    expect(
      agentConnectedOf({ onboardedBefore: false, onboardedAt: undefined, tokenUsedAt: '2026-10-28T12:00:00Z' }),
    ).toBe(false);
    expect(agentConnectedOf({ onboardedBefore: false, onboardedAt: null, tokenUsedAt: '2026-10-28T12:00:00Z' })).toBe(
      false,
    );
  });

  it("takes the watched token's use for a user onboarded already", () => {
    // Onboarded already (a key): the stamp is old news, the new token's use is the call.
    expect(agentConnectedOf({ onboardedBefore: true, onboardedAt: '2026-10-01T00:00:00Z', tokenUsedAt: null })).toBe(
      false,
    );
    expect(
      agentConnectedOf({ onboardedBefore: true, onboardedAt: undefined, tokenUsedAt: '2026-10-28T12:00:00Z' }),
    ).toBe(true);
  });
});

describe('replaceToken', () => {
  const created = { token: TOKEN, mcpToken: mcpToken({ id: 'T_2', last4: '9Le0' }) };

  it('revokes the token shown first, then makes another in its place', async () => {
    const order: string[] = [];
    const revoke = vi.fn(async (id: string) => {
      order.push(`revoke ${id}`);
      return { ok: true as const, data: true };
    });
    const create = vi.fn(async (name: string) => {
      order.push(`create ${name}`);
      return { ok: true as const, data: created };
    });

    expect(await replaceToken('T_1', 'Codex CLI on Linux', { revoke, create })).toEqual({ ok: true, created });
    expect(order).toEqual(['revoke T_1', 'create Codex CLI on Linux']);
  });

  it('makes nothing when the revoke fails, so the token shown stays the one live', async () => {
    const create = vi.fn();
    const result = await replaceToken('T_1', 'x', {
      revoke: async () => ({ ok: false as const, error: 'FAILED' as const }),
      create,
    });

    expect(result).toMatchObject({ ok: false, stage: 'revoke' });
    expect(create).not.toHaveBeenCalled();
  });

  it('says the old token is gone when the new one cannot be made', async () => {
    const result = await replaceToken('T_1', 'x', {
      revoke: async () => ({ ok: true as const, data: true }),
      create: async () => ({ ok: false as const, error: 'INVALID' as const, message: 'Too many tokens' }),
    });

    expect(result).toEqual({
      ok: false,
      stage: 'create',
      error: { ok: false, error: 'INVALID', message: 'Too many tokens' },
    });
  });
});

describe('unusedTokenOf', () => {
  it('is the newest token the agent has not called with', () => {
    const used = mcpToken({ id: 'T_1', lastUsedAt: '2026-10-27T10:00:00Z' });
    const older = mcpToken({ id: 'T_2' });
    const newer = mcpToken({ id: 'T_3' });

    expect(unusedTokenOf([used, older, newer])?.id).toBe('T_3');
    expect(unusedTokenOf([used])).toBeUndefined();
    expect(unusedTokenOf(undefined)).toBeUndefined();
  });

  it('is never an agent that signed in: there is no token of it to come back to', () => {
    const token = mcpToken({ id: 'T_1' });
    const signedIn = mcpToken({ id: 'T_2', kind: 'OAUTH', last4: null });
    expect(unusedTokenOf([token, signedIn])?.id).toBe('T_1');
    expect(unusedTokenOf([signedIn])).toBeUndefined();
  });
});
