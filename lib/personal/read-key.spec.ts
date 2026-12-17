import { afterEach, describe, expect, it, vi } from 'vitest';

import { readPersonalKey, readPersonalKeyWithin } from './read-key';

const answer = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('readPersonalKey', () => {
  it('reads one key of the answer, never kept', async () => {
    const fetch = vi.fn().mockResolvedValue(answer({ bar: { a: 1 }, other: 2 }));
    vi.stubGlobal('fetch', fetch);
    expect(await readPersonalKey('/api/me/section/bar', 'bar')).toEqual({ a: 1 });
    expect(fetch).toHaveBeenCalledWith('/api/me/section/bar', { cache: 'no-store' });
  });

  it('passes the signal on when given', async () => {
    const fetch = vi.fn().mockResolvedValue(answer({ bar: 1 }));
    vi.stubGlobal('fetch', fetch);
    const { signal } = new AbortController();
    await readPersonalKey('/p', 'bar', signal);
    expect(fetch).toHaveBeenCalledWith('/p', { cache: 'no-store', signal });
  });

  it('is undefined for a missing key, a null answer, a refusal, bad JSON or a failed fetch', async () => {
    const cases = [
      () => Promise.resolve(answer({ other: 1 })),
      () => Promise.resolve(answer(null)),
      () => Promise.resolve(answer({ bar: 1 }, 401)),
      () => Promise.resolve(new Response('not json', { status: 200 })),
      () => Promise.reject(new Error('offline')),
    ];
    for (const respond of cases) {
      vi.stubGlobal('fetch', vi.fn(respond));
      expect(await readPersonalKey('/p', 'bar')).toBeUndefined();
    }
  });

  it('keeps a falsy value as it is', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer({ bar: 0 })));
    expect(await readPersonalKey('/p', 'bar')).toBe(0);
  });
});

describe('readPersonalKeyWithin', () => {
  it('answers in time with the key', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer({ bar: 'yes' })));
    expect(await readPersonalKeyWithin('/p', 'bar', 1_000)).toBe('yes');
  });

  it('is undefined once the wait is over, and stops the read', async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    vi.stubGlobal(
      'fetch',
      vi.fn((_path: string, init: RequestInit) => {
        signal = init.signal ?? undefined;
        return new Promise<Response>(() => {});
      }),
    );
    const read = readPersonalKeyWithin('/p', 'bar', 3_000);
    await vi.advanceTimersByTimeAsync(2_999);
    expect(signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await read).toBeUndefined();
    expect(signal?.aborted).toBe(true);
  });
});
