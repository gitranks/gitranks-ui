// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/learn/issues.actions', () => ({ setLearnIssuesEmailAction: vi.fn(), readMoreLearnFixes: vi.fn() }));
vi.mock('@/lib/workspace/issue/masked-issue.actions', () => ({
  lookAtIssue: vi.fn(),
  signInToSeeIssue: vi.fn(),
  skipMaskedIssue: vi.fn(),
}));
// A person with a session.
vi.mock('@/lib/auth/session-hint', () => ({ hasSessionHint: () => true }));

const { MyProgressLive } = await import('./my-progress-live');
const { myProgress, myProgressEmpty } = await import('@/lib/learn/__fixtures__/my-progress');

/*
 * My progress without Interviews' row, as a learner Interviews is closed to gets it: the stored markup was drawn by
 * the page before Interviews joined it, so any change to today's page shows here.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

/** The day the stored markup was drawn: today as the route says it, in the person's own zone. */
const DRAWN_ON = '2026-11-27';

/** The page once the person's progress is in: Interviews answers that it is closed to them. */
async function markupOf(progress: unknown): Promise<string> {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (path: string) =>
      path.startsWith('/api/me/interviews/')
        ? json({ open: false, home: null })
        : json({ progress, today: DRAWN_ON, signedOut: false }),
    ),
  );
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => {
    root.render(<MyProgressLive view="courses" day={null} />);
  });
  await act(async () => {});
  const markup = host.innerHTML;
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
  return markup;
}

describe("My progress without Interviews' row", () => {
  // The calendar of days runs up to today: the route answers the day the stored markup was drawn, as the real route
  // answers the person's day, and the clock is held on it too, so the page does not gain a day each night, whatever the
  // machine's time zone. Only the date is held; timers and promises run as usual.
  beforeAll(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-11-27T12:00:00.000Z') });
  });
  afterAll(() => {
    vi.useRealTimers();
  });

  it("is today's page", async () => {
    const pages = [
      `<!-- progress -->\n${await markupOf(myProgress)}\n`,
      `<!-- nothing yet -->\n${await markupOf(myProgressEmpty)}\n`,
    ];
    await expect(pages.join('\n')).toMatchFileSnapshot('./__snapshots__/my-progress-today.html');
  });
});
