import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { signedFetch } = vi.hoisted(() => ({ signedFetch: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('../signed-fetch', () => ({ signedFetch }));

const { ORIGINAL_USER_AGENT_HEADER } = await import('@/lib/app-consts');
const { BUILD_ATTEMPT_TIMEOUT_MS, BUILD_RETRIES, request, requestPartial } = await import('./request');

const answer = (status: number, body: unknown, statusText = '') =>
  signedFetch.mockResolvedValueOnce(
    new Response(typeof body === 'string' ? body : JSON.stringify(body), {
      status,
      statusText,
      headers: { 'Content-Type': 'application/json' },
    }),
  );

describe('request', () => {
  beforeEach(() => signedFetch.mockReset());

  it('answers the data of a 200', async () => {
    answer(200, { data: { ok: true } });
    expect(await request('{ ok }')).toEqual({ data: { ok: true }, status: 200 });
  });

  it('throws the GraphQL errors of a 200', async () => {
    const errors = [{ message: 'Not found', extensions: { code: 'NOT_FOUND' } }];
    answer(200, { data: null, errors });
    await expect(request('{ ok }')).rejects.toThrow(JSON.stringify(errors));
  });

  it('throws the errors of a 200 that holds data too', async () => {
    const errors = [
      { message: 'down', path: ['b'] },
      { message: 'gone', path: ['c'], extensions: { code: 'NOT_FOUND' } },
    ];
    answer(200, { data: { a: 1, b: null, c: null }, errors });
    await expect(request('{ a b c }')).rejects.toThrow(new Error(JSON.stringify(errors)));
  });

  it.each([[[]], [{ message: 'odd' }], [true]])(
    'throws errors that are no list of any, data or not: %j',
    async (errors) => {
      for (const read of [request, requestPartial]) {
        for (const data of [{ ok: true }, null]) {
          answer(200, { data, errors });
          await expect(read('{ ok }')).rejects.toThrow(new Error(JSON.stringify(errors)));
        }
      }
    },
  );

  it('sends the caller and its options', async () => {
    answer(200, { data: { ok: true } });
    const { signal } = new AbortController();
    await request(
      '{ ok }',
      { id: 1 },
      {
        source: 'client',
        githubLogin: 'octocat',
        accountEmail: 'o@x.test',
        accountEmailVerified: true,
        accountGithubNodeId: 'U_kgDOAAjmPw',
        originalUserAgent: 'UA',
        revalidate: 60,
        signal,
      },
    );
    const [path, init, ...caller] = signedFetch.mock.calls[0];
    expect(path).toBe('/graphql');
    expect(JSON.parse(init.body)).toEqual({ query: '{ ok }', variables: { id: 1 } });
    expect(init).toMatchObject({ method: 'POST', next: { revalidate: 60 } });
    expect(init.signal).toBe(signal);
    expect(init.headers).toMatchObject({ [ORIGINAL_USER_AGENT_HEADER]: 'UA' });
    expect(caller).toEqual(['client', 'octocat', 'o@x.test', true, 'U_kgDOAAjmPw']);
  });

  it('throws the GraphQL errors a 400 carries: an unknown field, a variable it cannot read', async () => {
    const unknown = [
      {
        message: 'Cannot query field "skipIssue" on type "Mutation".',
        extensions: { code: 'GRAPHQL_VALIDATION_FAILED' },
      },
    ];
    answer(400, { errors: unknown }, 'Bad Request');
    await expect(request('mutation { skipIssue }')).rejects.toThrow(JSON.stringify(unknown));

    const coercion = [{ message: 'Variable "$plan" got invalid value "X"', extensions: { code: 'BAD_USER_INPUT' } }];
    answer(400, { errors: coercion }, 'Bad Request');
    await expect(request('mutation($plan: P!) { a(plan: $plan) }')).rejects.toThrow(JSON.stringify(coercion));
  });

  it('keeps the status for an answer without GraphQL errors', async () => {
    answer(400, 'not json', 'Bad Request');
    await expect(request('{ ok }')).rejects.toThrow('GraphQL error! 400: Bad Request');
    answer(502, { errors: [{ message: 'upstream' }] }, 'Bad Gateway');
    await expect(request('{ ok }')).rejects.toThrow('GraphQL error! 502: Bad Gateway');
  });

  describe('partial', () => {
    it('answers the data and no errors of a 200', async () => {
      answer(200, { data: { ok: true } });
      expect(await requestPartial('{ ok }')).toEqual({ data: { ok: true }, errors: [], status: 200 });
    });

    it('answers the data together with the errors', async () => {
      const errors = [{ message: 'down', path: ['b'], extensions: { code: 'SERVICE_UNAVAILABLE' } }];
      answer(200, { data: { a: 1, b: null }, errors });
      expect(await requestPartial('{ a b }')).toEqual({ data: { a: 1, b: null }, errors, status: 200 });
    });

    it('throws when no data came: errors alone, a refused query, a failed request', async () => {
      const errors = [{ message: 'nope', extensions: { code: 'GRAPHQL_VALIDATION_FAILED' } }];
      for (const body of [{ data: null, errors }, { errors }]) {
        answer(200, body);
        await expect(requestPartial('{ ok }')).rejects.toThrow(JSON.stringify(errors));
      }
      answer(400, { errors }, 'Bad Request');
      await expect(requestPartial('{ ok }')).rejects.toThrow(JSON.stringify(errors));
      answer(502, 'gateway', 'Bad Gateway');
      await expect(requestPartial('{ ok }')).rejects.toThrow('GraphQL error! 502: Bad Gateway');
    });
  });

  describe('during the build', () => {
    beforeEach(() => {
      vi.stubEnv('NEXT_PHASE', 'phase-production-build');
      vi.useFakeTimers();
    });
    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllEnvs();
    });

    const settle = async <T>(promise: Promise<T>) => {
      const result = promise.then(
        (value) => ({ value }),
        (error: unknown) => ({ error }),
      );
      await vi.runAllTimersAsync();
      return result;
    };

    it.each([502, 503, 504])('asks again after a %i and answers the next good answer', async (status) => {
      answer(status, 'gateway', 'Gateway');
      answer(200, { data: { ok: true } });
      expect(await settle(request('{ ok }'))).toEqual({ value: { data: { ok: true }, status: 200 } });
      expect(signedFetch).toHaveBeenCalledTimes(2);
    });

    it('asks again after a network error', async () => {
      signedFetch.mockRejectedValueOnce(new TypeError('fetch failed'));
      answer(200, { data: { ok: true } });
      expect(await settle(request('{ ok }'))).toEqual({ value: { data: { ok: true }, status: 200 } });
      expect(signedFetch).toHaveBeenCalledTimes(2);
    });

    it(`stops after ${BUILD_RETRIES} retries, and the last answer stands`, async () => {
      for (let at = 0; at <= BUILD_RETRIES; at += 1) answer(502, 'gateway', 'Bad Gateway');
      const result = (await settle(request('{ ok }'))) as { error?: Error };
      expect(result.error?.message).toBe('GraphQL error! 502: Bad Gateway');
      expect(signedFetch).toHaveBeenCalledTimes(BUILD_RETRIES + 1);
    });

    it('waits 0.5 s, 1 s and 2 s between attempts', async () => {
      for (let at = 0; at < BUILD_RETRIES; at += 1) answer(503, 'busy', 'Service Unavailable');
      answer(200, { data: { ok: true } });
      const pending = request('{ ok }');
      await vi.advanceTimersByTimeAsync(0);
      expect(signedFetch).toHaveBeenCalledTimes(1);
      for (const [step, calls] of [
        [500, 2],
        [1000, 3],
        [2000, 4],
      ]) {
        await vi.advanceTimersByTimeAsync(step - 1);
        expect(signedFetch).toHaveBeenCalledTimes(calls - 1);
        await vi.advanceTimersByTimeAsync(1);
        expect(signedFetch).toHaveBeenCalledTimes(calls);
      }
      await expect(pending).resolves.toEqual({ data: { ok: true }, status: 200 });
    });

    it('throws the last network error when every attempt fails', async () => {
      for (let at = 0; at <= BUILD_RETRIES; at += 1)
        signedFetch.mockRejectedValueOnce(new TypeError(`fetch failed ${at}`));
      const result = (await settle(request('{ ok }'))) as { error?: Error };
      expect(result.error?.message).toBe(`fetch failed ${BUILD_RETRIES}`);
      expect(signedFetch).toHaveBeenCalledTimes(BUILD_RETRIES + 1);
    });

    it(`gives each attempt ${BUILD_ATTEMPT_TIMEOUT_MS / 1000} s, and a timed-out attempt fails the read at once`, async () => {
      signedFetch.mockRejectedValueOnce(
        Object.assign(new Error('The operation was aborted due to timeout'), { name: 'TimeoutError' }),
      );
      const result = (await settle(request('{ ok }'))) as { error?: Error };
      expect(result.error?.name).toBe('TimeoutError');
      expect(signedFetch).toHaveBeenCalledTimes(1);
      const init = signedFetch.mock.calls[0][1] as RequestInit;
      expect(init.signal).toBeInstanceOf(AbortSignal);
    });

    it('gives every attempt its own time limit', async () => {
      answer(502, 'gateway', 'Bad Gateway');
      answer(200, { data: { ok: true } });
      await settle(request('{ ok }'));
      const [first, second] = signedFetch.mock.calls.map(([, init]) => (init as RequestInit).signal);
      expect(first).toBeInstanceOf(AbortSignal);
      expect(second).toBeInstanceOf(AbortSignal);
      expect(second).not.toBe(first);
    });

    it('never asks again for other statuses or GraphQL errors', async () => {
      answer(500, 'oops', 'Internal Server Error');
      expect(((await settle(request('{ ok }'))) as { error?: Error }).error?.message).toBe(
        'GraphQL error! 500: Internal Server Error',
      );
      answer(200, { data: null, errors: [{ message: 'nope' }] });
      await settle(request('{ ok }'));
      expect(signedFetch).toHaveBeenCalledTimes(2);
    });
  });

  it('sets no time limit of its own at request time', async () => {
    answer(200, { data: { ok: true } });
    await request('{ ok }');
    expect((signedFetch.mock.calls[0][1] as RequestInit).signal).toBeUndefined();
  });

  it('never asks again at request time', async () => {
    answer(502, 'gateway', 'Bad Gateway');
    await expect(request('{ ok }')).rejects.toThrow('GraphQL error! 502: Bad Gateway');
    signedFetch.mockRejectedValueOnce(new TypeError('fetch failed'));
    await expect(request('{ ok }')).rejects.toThrow('fetch failed');
    expect(signedFetch).toHaveBeenCalledTimes(2);
  });
});
