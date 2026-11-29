import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { ContributeError, LearnError, PAGE_ERROR_PATH, reportPageError, SharedPageError } from './try-again';

const textOf = (Page: typeof ContributeError) =>
  renderToStaticMarkup(<Page error={new Error('down')} reset={() => {}} />)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

describe('the "try again" pages', () => {
  it('say which product did not load, or name none on a page both products open, with the same two ways on', () => {
    expect(textOf(ContributeError)).toBe(
      'Contribute did not load Your data is safe; we could not read it just now. Try again in a minute. Try again Back to GitRanks',
    );
    expect(textOf(LearnError)).toBe(
      'This page did not load Your progress is safe; we could not read it just now. Try again in a minute. Try again Back to GitRanks',
    );
    expect(textOf(SharedPageError)).toBe(
      'This page did not load Your work is safe; we could not read it just now. Try again in a minute. Try again Back to GitRanks',
    );
  });

  it('are the ones every error file uses', async () => {
    const contribute = [
      await import('@/app/(workspace)/contribute/error'),
      await import('@/app/(workspace)/my/error'),
      await import('@/app/(public)/contribute/error'),
      await import('@/app/(onboarding)/contribute/start/error'),
    ];
    const learn = [
      await import('@/app/(learn)/error'),
      await import('@/app/(player)/learn/error'),
      await import('@/app/(public)/learn/error'),
    ];
    for (const page of contribute) expect(page.default).toBe(ContributeError);
    for (const page of learn) expect(page.default).toBe(LearnError);
    expect((await import('@/app/(player)/my/error')).default).toBe(SharedPageError);
  });

  it("report what they caught for the server's log: the path without its query, the digest, the name and message", () => {
    const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetch);
    vi.stubGlobal('location', { pathname: '/my/pull-requests/acme/widgets/42/approve', search: '?resume=k' });
    reportPageError(Object.assign(new Error('An error occurred in the Server Components render.'), { digest: '1234' }));
    expect(fetch).toHaveBeenCalledTimes(1);
    const [path, init] = fetch.mock.calls[0];
    expect(path).toBe(PAGE_ERROR_PATH);
    expect(init).toMatchObject({ method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' } });
    expect(JSON.parse(init.body)).toEqual({
      path: '/my/pull-requests/acme/widgets/42/approve',
      digest: '1234',
      name: 'Error',
      message: 'An error occurred in the Server Components render.',
    });
    // A failed report is let go: the page never waits on it.
    fetch.mockRejectedValueOnce(new TypeError('offline'));
    expect(() => reportPageError(new Error('x'))).not.toThrow();
    vi.unstubAllGlobals();
  });
});
