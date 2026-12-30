// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from 'vitest';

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

it('Europe is the EU with its parts of their own code, the rest of the EEA, Switzerland and the UK', () => {
  for (const country of ['DE', 'FR', 'IE', 'HR', 'NO', 'IS', 'LI', 'CH', 'GB', 'RE', 'AX'])
    expect(isOutsideEuropeCode(country), country).toBe(false);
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

it('is Europe for the page when the country cannot be read, and looks again on the next', async () => {
  edge.mockRejectedValue(new Error('off'));
  expect(await onNewPage()).toEqual([false, false]);
  edge.mockResolvedValue(new Response('loc=US\n', { status: 403 }));
  expect(await onNewPage()).toEqual([false, false]);
  from('XX');
  expect(await onNewPage()).toEqual([false, false]);
  from('DE');
  expect(await onNewPage()).toEqual([false, false]);
  await onNewPage();
  expect(edge).toHaveBeenCalledTimes(4);
});
