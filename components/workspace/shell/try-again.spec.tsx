// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ContributeError, LearnError, SharedPageError, SiteError } from './try-again';
import { PAGE_ERROR_PATH, reportPageError } from '@/lib/shell/report-page-error';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** A `fetch` that answers the report, on a page at Approve's address with a query. */
const stubReport = () => {
  const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', fetch);
  vi.stubGlobal('location', { pathname: '/my/pull-requests/acme/widgets/42/approve', search: '?resume=k' });
  return fetch;
};

afterEach(() => vi.unstubAllGlobals());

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
    expect(textOf(SiteError)).toBe(
      'This page did not load We could not read it just now. Try again in a minute. Try again Back to GitRanks',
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

  it("report what they caught for the server's log: the path without its query, the digest and the name", () => {
    const fetch = stubReport();
    reportPageError(Object.assign(new Error('An error occurred in the Server Components render.'), { digest: '1234' }));
    expect(fetch).toHaveBeenCalledTimes(1);
    const [path, init] = fetch.mock.calls[0];
    expect(path).toBe(PAGE_ERROR_PATH);
    expect(init).toMatchObject({ method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' } });
    // A server error's message is Next's own words: the digest is the key to its log line.
    expect(JSON.parse(init.body)).toEqual({
      path: '/my/pull-requests/acme/widgets/42/approve',
      digest: '1234',
      name: 'Error',
      message: '',
    });
  });

  it("send a browser error's message cut short, and let a failed report go", () => {
    const fetch = stubReport();
    reportPageError(new TypeError('m'.repeat(500)));
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({
      digest: '',
      name: 'TypeError',
      message: 'm'.repeat(120),
    });
    fetch.mockRejectedValueOnce(new TypeError('offline'));
    expect(() => reportPageError(new Error('x'))).not.toThrow();
  });

  it('report once as the page opens, not again for the same error', async () => {
    const fetch = stubReport();
    const container = document.createElement('div');
    const root = createRoot(container);
    const error = Object.assign(new Error('down'), { digest: '99' });
    await act(async () => root.render(<SharedPageError error={error} reset={() => {}} />));
    await act(async () => root.render(<SharedPageError error={error} reset={() => {}} />));
    expect(fetch).toHaveBeenCalledTimes(1);
    act(() => root.unmount());
  });
});
