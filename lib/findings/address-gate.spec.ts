import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect } = vi.hoisted(() => ({ graphqlDirect: vi.fn() }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const PATH = '/findings/rust-stars-2026-11-k3f7q2ma';
const answer = (state: string, more = {}) => ({
  contentPageState: { state, selfCanonical: [], withdrawnAt: null, ...more },
});

/** The gate as a process just started has it: no failure on record. */
const freshGate = async () => {
  vi.resetModules();
  return import('./address-gate');
};

beforeEach(() => {
  vi.useFakeTimers({ now: Date.UTC(2026, 11, 14, 9) });
  graphqlDirect.mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => vi.useRealTimers());

describe("an address's state", () => {
  it.each([
    [
      answer('withdrawn', { withdrawnAt: '2026-12-14T09:20:11.000Z' }),
      { kind: 'withdrawn', at: '2026-12-14T09:20:11.000Z' },
    ],
    [answer('withdrawn'), { kind: 'withdrawn', at: null }],
    [answer('none'), { kind: 'none' }],
    [answer('public', { selfCanonical: ['7k2x'] }), { kind: 'public', selfCanonical: ['7k2x'] }],
    // No list means that no ending is an address of its own.
    [answer('public', { selfCanonical: null }), { kind: 'public', selfCanonical: [] }],
    [answer('list'), { kind: 'list' }],
    // An answer that says neither is no answer.
    [answer('paused'), { kind: 'unread' }],
  ])('is %j as %j', async (given, state) => {
    const { findingsStateOf } = await freshGate();
    graphqlDirect.mockResolvedValueOnce(given);
    expect(await findingsStateOf(PATH)).toEqual(state);
  });

  it('is asked each time: a page that was there a moment ago may be gone', async () => {
    const { findingsStateOf } = await freshGate();
    graphqlDirect.mockResolvedValueOnce(answer('public')).mockResolvedValueOnce(answer('none'));
    expect((await findingsStateOf(PATH)).kind).toBe('public');
    expect((await findingsStateOf(PATH)).kind).toBe('none');
    expect(graphqlDirect).toHaveBeenCalledTimes(2);
  });

  it('is unread when the ask fails, never none, and is not asked again for five seconds', async () => {
    const { findingsStateOf, findingsDraftOf, FINDINGS_ASK_FAIL_MS } = await freshGate();
    graphqlDirect.mockRejectedValueOnce(new Error('503'));
    expect(await findingsStateOf(PATH)).toEqual({ kind: 'unread' });

    graphqlDirect.mockResolvedValue(answer('public'));
    vi.advanceTimersByTime(FINDINGS_ASK_FAIL_MS - 1);
    expect(await findingsStateOf(`${PATH}x`)).toEqual({ kind: 'unread' });
    expect(await findingsDraftOf('0a')).toBe('unread');
    expect(graphqlDirect).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);
    expect((await findingsStateOf(PATH)).kind).toBe('public');
  });

  it.each([null, undefined, {}, { contentPageState: null }])('is unread when the answer is %j', async (given) => {
    const { findingsStateOf } = await freshGate();
    graphqlDirect.mockResolvedValueOnce(given);
    expect(await findingsStateOf(PATH)).toEqual({ kind: 'unread' });
  });

  it('is given up after two seconds', async () => {
    vi.useRealTimers();
    const timeout = vi.spyOn(AbortSignal, 'timeout');
    const { findingsStateOf } = await freshGate();
    graphqlDirect.mockResolvedValueOnce(answer('none'));
    await findingsStateOf(PATH);
    expect(timeout).toHaveBeenCalledExactlyOnceWith(2_000);
    expect(graphqlDirect.mock.calls[0][2]).toEqual({ source: 'ssr', signal: timeout.mock.results[0].value });
  });
});

describe('a draft', () => {
  it('is there or not, and a failed ask names no key in the log', async () => {
    const { findingsDraftOf, FINDINGS_ASK_FAIL_MS } = await freshGate();
    const key = '0a'.repeat(16);
    graphqlDirect.mockResolvedValueOnce({ contentPageDraft: { path: PATH } });
    expect(await findingsDraftOf(key)).toBe('there');
    graphqlDirect.mockResolvedValueOnce({ contentPageDraft: null });
    expect(await findingsDraftOf(key)).toBe('none');
    graphqlDirect.mockRejectedValueOnce(new Error(`no answer for ${key}`));
    expect(await findingsDraftOf(key)).toBe('unread');
    vi.advanceTimersByTime(FINDINGS_ASK_FAIL_MS);
    graphqlDirect.mockResolvedValueOnce(null);
    expect(await findingsDraftOf(key)).toBe('unread');
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(key);
  });
});
