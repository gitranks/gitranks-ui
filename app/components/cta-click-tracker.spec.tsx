// @vitest-environment jsdom
import { act, type ReactNode, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CtaClickTracker } from './cta-click-tracker';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** What Next's router keeps on an entry: without `__NA`, Back to the entry loads the whole page again. */
const ROUTER_STATE = { __NA: true, __PRIVATE_NEXTJS_INTERNALS_TREE: { tree: ['', {}], renderedSearch: '' } };

/** The addresses the router was told of. */
const heard = vi.fn();

/**
 * Next's router (`next/dist/client/components/app-router.js`), as far as the history goes: around the page, it takes
 * over `replaceState` in an effect, so after the effects of what it holds. From then on a call without the router's
 * state gets it copied in, and the router hears the address; a call with it goes straight to the browser.
 */
function RouterStandIn({ children }: { children: ReactNode }) {
  useEffect(() => {
    const original = window.history.replaceState.bind(window.history);
    window.history.replaceState = (data, unused, url) => {
      if (data?.__NA) return original(data, unused, url);
      heard(url);
      original({ ...data, ...window.history.state }, unused, url);
    };
    return () => {
      window.history.replaceState = original;
    };
  }, []);
  return children;
}

let root: Root;
const sendBeacon = vi.fn(() => true);

const open = async (address: string) => {
  window.history.replaceState(ROUTER_STATE, '', address);
  root = createRoot(document.createElement('div'));
  await act(async () =>
    root.render(
      <RouterStandIn>
        <CtaClickTracker />
      </RouterStandIn>,
    ),
  );
};
const close = () => act(async () => root.unmount());
const address = () => window.location.pathname + window.location.search + window.location.hash;

beforeEach(() => {
  sendBeacon.mockClear();
  heard.mockClear();
  vi.stubGlobal('navigator', { sendBeacon });
  window.sessionStorage.clear();
});

afterEach(async () => {
  await close();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

describe('CtaClickTracker', () => {
  it('takes the post tag off the address and leaves the rest of it', async () => {
    await open('/by/stars/1?t=42&country=Germany#top');
    expect(address()).toBe('/by/stars/1?country=Germany#top');
  });

  it("keeps the router's state on the entry, so Back shows the page instead of loading it again", async () => {
    await open('/by/stars/1?t=42');
    expect(window.history.state).toEqual(ROUTER_STATE);
  });

  it('tells the router the new address, so a refresh does not bring the tag back', async () => {
    await open('/by/stars/1?t=42');
    expect(heard.mock.calls).toEqual([['/by/stars/1']]);
  });

  it('counts a click once, and keeps the state when the tag is seen again', async () => {
    await open('/by/stars/1?t=42');
    await close();
    await open('/by/stars/1?t=42');
    expect(sendBeacon).toHaveBeenCalledTimes(1);
    expect(address()).toBe('/by/stars/1');
    expect(window.history.state).toEqual(ROUTER_STATE);
  });

  it('leaves an address without a tag alone', async () => {
    await open('/by/stars/1?country=Germany');
    expect(sendBeacon).not.toHaveBeenCalled();
    expect(address()).toBe('/by/stars/1?country=Germany');
    expect(window.history.state).toEqual(ROUTER_STATE);
  });
});
