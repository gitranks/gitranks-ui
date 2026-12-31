import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  reportContributeConnect,
  reportContributeStep,
  reportContributeStepOnce,
  reportLearnEvent,
} from './click-report';

const { region } = vi.hoisted(() => ({ region: { outside: true } }));
vi.mock('@/lib/visitor-region/browser-region', () => ({ isOutsideEurope: async () => region.outside }));

/** What the browser sent, read back from its beacons. */
const sent = async (beacon: ReturnType<typeof vi.fn>) =>
  Promise.all(beacon.mock.calls.map(async ([, body]) => JSON.parse(await (body as Blob).text())));

describe('reports from the browser', () => {
  let stored: Map<string, string>;
  let beacon: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    stored = new Map([
      ['contribute_last_click_v1', JSON.stringify({ source: 'learn_home_issue', path: '/learn', at: Date.now() })],
    ]);
    const storage = {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => stored.set(key, value),
      removeItem: (key: string) => stored.delete(key),
    };
    beacon = vi.fn(() => true);
    vi.stubGlobal('window', {
      localStorage: storage,
      sessionStorage: storage,
      location: { pathname: '/my/start/driftwood-js/driftwood/934' },
    });
    vi.stubGlobal('navigator', { sendBeacon: beacon });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('names a connect by the click that led to it, on the page it was made', async () => {
    reportContributeConnect('agent');
    expect(await sent(beacon)).toEqual([
      { kind: 'connect', path: '/my/start/driftwood-js/driftwood/934', target: 'agent', source: 'learn_home_issue' },
    ]);
    expect(stored.has('contribute_last_click_v1')).toBe(false);
  });

  it("adds the tab's first tag to a connect, and to nothing else, when that is on", async () => {
    const landedAt = '2026-12-01T10:00:00.000Z';
    stored.set('tracked_cta_short_ids_v1', JSON.stringify([{ tag: 'aB3_x-9Z', at: landedAt }, { tag: 'zZ9_y-8A' }]));
    reportContributeConnect('agent');
    vi.stubEnv('NEXT_PUBLIC_VISIT_REPORTS', 'visits,actions');
    reportContributeConnect('key');
    reportContributeStep('learn_start');
    expect((await sent(beacon)).map(({ touch }) => touch)).toEqual([
      undefined,
      { tag: 'aB3_x-9Z', landedAt },
      undefined,
    ]);
  });

  it('names a connect by the place it was made, when told, and still forgets the click', async () => {
    reportContributeConnect('agent', 'learn_start');
    expect(await sent(beacon)).toEqual([
      { kind: 'connect', path: '/my/start/driftwood-js/driftwood/934', target: 'agent', source: 'learn_start' },
    ]);
    expect(stored.has('contribute_last_click_v1')).toBe(false);
  });

  it("counts the start page's views and its move to the lesson page", async () => {
    reportLearnEvent({ kind: 'learn_view', event: 'learn_start_view', source: 'learn_start' });
    reportLearnEvent({ kind: 'learn_view', event: 'learn_start_claimed', source: 'learn_start' });
    expect((await sent(beacon)).map(({ event, source, path }) => [event, source, path])).toEqual([
      ['learn_start_view', 'learn_start', '/my/start/driftwood-js/driftwood/934'],
      ['learn_start_claimed', 'learn_start', '/my/start/driftwood-js/driftwood/934'],
    ]);
  });

  it('counts a step that is no click as a click from its source, and keeps the click a connect names', async () => {
    reportContributeStep('contribute_approve');
    expect(await sent(beacon)).toEqual([
      { kind: 'click', path: '/my/start/driftwood-js/driftwood/934', source: 'contribute_approve' },
    ]);
    expect(stored.has('contribute_last_click_v1')).toBe(true);
  });

  it('counts a once-only step once for this browser, from Europe once for the tab', async () => {
    const tab = new Map<string, string>();
    vi.stubGlobal('window', {
      ...window,
      sessionStorage: {
        getItem: (key: string) => tab.get(key) ?? null,
        setItem: (key: string, value: string) => tab.set(key, value),
      },
    });
    for (const outside of [true, false]) {
      region.outside = outside;
      await reportContributeStepOnce('contribute_setup_marked');
      await reportContributeStepOnce('contribute_setup_marked');
      expect([stored.has('contribute_steps_once_v1'), tab.has('contribute_steps_once_v1')]).toEqual([true, !outside]);
    }
    expect((await sent(beacon)).map(({ source }) => source)).toEqual([
      'contribute_setup_marked',
      'contribute_setup_marked',
    ]);
  });
});
