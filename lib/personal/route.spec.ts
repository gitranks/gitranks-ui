import type { Session } from 'next-auth';
import { describe, expect, it, vi } from 'vitest';

import { PERSONAL_NO_STORE, personalReadResponse, personalViewerOf, personalWrite } from './route';

type Refusal = 'SIGNED_OUT' | 'INVALID' | 'LIMITED' | 'FAILED';
const STATUS: Record<Refusal, number> = { SIGNED_OUT: 401, INVALID: 400, LIMITED: 429, FAILED: 502 };

const session = (extra: Partial<Session> = {}) =>
  ({ user: { githubLogin: 'octocat' }, expires: '2099-01-01T00:00:00.000Z', ...extra }) as Session;

const post = (auth: Session | null, body: string, type: string | null = 'application/json') =>
  Object.assign(
    new Request('https://gitranks.com/api/me/section/write', {
      method: 'POST',
      body,
      headers: type ? { 'content-type': type } : {},
    }),
    { auth },
  );

describe('personalViewerOf', () => {
  it('is the session’s own login', () => {
    expect(personalViewerOf({ auth: session() })).toBe('octocat');
  });

  it('is none signed out, and for a session that needs a new sign-in', () => {
    expect(personalViewerOf({ auth: null })).toBeUndefined();
    expect(personalViewerOf({ auth: session({ error: 'RefreshTokenError' } as Partial<Session>) })).toBeUndefined();
  });
});

describe('personalReadResponse', () => {
  it('answers `{ [key]: value }`, never kept', async () => {
    const res = personalReadResponse('home', { a: 1 });
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe(PERSONAL_NO_STORE['Cache-Control']);
    expect(await res.json()).toEqual({ home: { a: 1 } });
  });

  it('answers a null value as null', async () => {
    expect(await personalReadResponse('home', null).json()).toEqual({ home: null });
  });
});

describe('personalWrite', () => {
  it('signed out: SIGNED_OUT with its status, without writing', async () => {
    const write = vi.fn();
    const res = await personalWrite<string, Refusal>(post(null, '{}'), write, STATUS);
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ ok: false, error: 'SIGNED_OUT' });
    expect(write).not.toHaveBeenCalled();
  });

  it('a body that is not a JSON object: INVALID with its status, without writing', async () => {
    const write = vi.fn();
    for (const [body, type] of [
      ['{}', 'text/plain'],
      ['{}', null],
      ['not json', 'application/json'],
      ['[1]', 'application/json'],
      ['null', 'application/json'],
      ['"text"', 'application/json'],
    ] as const) {
      const res = await personalWrite<string, Refusal>(post(session(), body, type), write, STATUS);
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ ok: false, error: 'INVALID' });
    }
    expect(write).not.toHaveBeenCalled();
  });

  it('writes as the session’s person with the body, and answers its result, never kept', async () => {
    const write = vi.fn().mockResolvedValue({ ok: true, data: 'saved' });
    const res = await personalWrite<string, Refusal>(
      post(session(), '{"a":1}', 'Application/JSON; charset=utf-8'),
      write,
      STATUS,
    );
    expect(write).toHaveBeenCalledWith('octocat', { a: 1 });
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('private, no-store');
    expect(await res.json()).toEqual({ ok: true, data: 'saved' });
  });

  it('answers a refused write with the section’s status for it', async () => {
    const write = vi.fn().mockResolvedValue({ ok: false, error: 'LIMITED' });
    const res = await personalWrite<string, Refusal>(post(session(), '{}'), write, STATUS);
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ ok: false, error: 'LIMITED' });
  });
});
