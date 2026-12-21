import { afterEach, describe, expect, it, vi } from 'vitest';

import { readSession } from './read-session';

const PERSON = { user: { name: 'Octo Cat', githubLogin: 'octocat' }, expires: '2999-01-01T00:00:00.000Z' };

const person = () => Response.json(PERSON);
const nobody = () => Response.json(null);
const limited = () => new Response('<html>Too many requests</html>', { status: 429 });
const broken = () => new Response('{"message":"oops"}', { status: 502 });

afterEach(() => vi.unstubAllGlobals());

describe('readSession', () => {
  it('counts only a 2xx answer: a person, or nobody', async () => {
    const answers: (() => Response)[] = [
      person,
      nobody,
      () => Response.json({}),
      limited,
      broken,
      () => new Response('not json'),
    ];
    const fetchMock = vi.fn(async () => {
      const next = answers.shift();
      if (!next) throw new Error('no answer left');
      return next();
    });
    vi.stubGlobal('fetch', fetchMock);
    expect(await readSession()).toEqual({ ok: true, session: PERSON });
    expect(await readSession()).toEqual({ ok: true, session: null });
    expect(await readSession()).toEqual({ ok: true, session: null });
    expect(await readSession()).toEqual({ ok: false });
    expect(await readSession()).toEqual({ ok: false });
    expect(await readSession()).toEqual({ ok: false });
    // A network error.
    expect(await readSession()).toEqual({ ok: false });
    expect(fetchMock).toHaveBeenCalledWith('/api/auth/session', expect.objectContaining({ cache: 'no-store' }));
  });
});
