// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { isOutsideEuropeCode } from './europe';

const edge = vi.fn<() => Promise<Response>>();
const from = (country: string) =>
  edge.mockImplementation(async () => new Response(`h=x\ncolo=FRA\nloc=${country}\ntls=1\n`));

/** A page load: the module starts anew, what the tab holds stays. */
async function onNewPage() {
  vi.resetModules();
  const { isOutsideEurope } = await import('./browser-region');
  return Promise.all([isOutsideEurope(), isOutsideEurope()]);
}

beforeEach(() => {
  sessionStorage.clear();
  edge.mockReset();
  vi.stubGlobal('fetch', edge);
});

it('Europe is the EU, the rest of the EEA, Switzerland, the UK, their territories and the small states', () => {
  const listed =
    'AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK IS LI NO CH GB ' +
    'AX BL GF GP MF MQ NC PF PM RE TF WF YT FO GL AW BQ CW SX BV SJ GG GI IM JE AI BM FK GS IO KY MS PN SH TC VG AD MC SM VA';
  expect(listed.split(' ').filter(isOutsideEuropeCode)).toEqual([]);
  for (const country of ['US', 'UA', 'TR', 'RS', 'BR', 'IN']) expect(isOutsideEuropeCode(country), country).toBe(true);
});

it('a country nobody could tell is never outside', () => {
  for (const country of [undefined, null, '', 'XX', 'T1', 'us', 'DEU'])
    expect(isOutsideEuropeCode(country)).toBe(false);
});

it('looks the country up once a tab', async () => {
  from('US');
  expect(await onNewPage()).toEqual([true, true]);
  expect(await onNewPage()).toEqual([true, true]);
  expect(edge).toHaveBeenCalledOnce();
});

describe('a country that cannot be read', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('is asked for once more before it counts as Europe', async () => {
    edge.mockRejectedValueOnce(new Error('off'));
    edge.mockResolvedValueOnce(new Response('loc=US\n'));
    const answer = onNewPage();
    await vi.runAllTimersAsync();
    expect(await answer).toEqual([true, true]);
    expect(edge).toHaveBeenCalledTimes(2);
  });

  it('is Europe for the one that asked, and is looked up again on the same page', async () => {
    edge.mockImplementation(async () => new Response('loc=US\n', { status: 403 }));
    vi.resetModules();
    const { isOutsideEurope } = await import('./browser-region');
    const first = isOutsideEurope();
    await vi.runAllTimersAsync();
    expect(await first).toBe(false);
    from('US');
    expect(await isOutsideEurope()).toBe(true);
  });

  it('is not kept for the tab when the edge names none', async () => {
    from('XX');
    expect(await onNewPage()).toEqual([false, false]);
    from('US');
    expect(await onNewPage()).toEqual([true, true]);
  });
});
