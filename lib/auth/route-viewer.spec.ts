import type { Session } from 'next-auth';
import { describe, expect, it } from 'vitest';

import { viewerOf } from './route-viewer';

const session = (over: Partial<Session> = {}): Session => ({
  user: { githubLogin: 'octocat' },
  expires: '2099-01-01T00:00:00.000Z',
  ...over,
});

describe('viewerOf', () => {
  it("is the session's own login", () => {
    expect(viewerOf({ auth: session() })).toBe('octocat');
  });

  it('is nobody signed out, without a login, and for a session that carries an error', () => {
    expect(viewerOf({ auth: null })).toBeUndefined();
    expect(viewerOf({ auth: session({ user: {} }) })).toBeUndefined();
    expect(viewerOf({ auth: session({ error: 'RefreshTokenError' }) })).toBeUndefined();
  });
});
