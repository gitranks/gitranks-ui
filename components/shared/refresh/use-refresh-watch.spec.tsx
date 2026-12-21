// @vitest-environment jsdom
import { Activity, act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type RefreshCheck, type RefreshWatch, useRefreshWatch } from './use-refresh-watch';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const SECOND = 1_000;
const MINUTE = 60 * SECOND;

describe('useRefreshWatch', () => {
  let container: HTMLDivElement;
  let root: Root;
  let watch: RefreshWatch;
  const check = vi.fn<() => Promise<RefreshCheck>>();
  const onReload = vi.fn();
  const onTimeout = vi.fn();

  type Options = { overlap?: boolean; checkAtTimeout?: boolean };
  const Probe = (options: Options) => {
    // New callbacks at each render, as the buttons pass them.
    watch = useRefreshWatch({
      check: () => check(),
      onReload: () => onReload(),
      onTimeout: () => onTimeout(),
      ...options,
    });
    return null;
  };
  const mount = (options: Options = {}) => act(async () => root.render(<Probe {...options} />));
  const run = (step: () => void) => act(async () => step());
  const tick = async (ms: number) => {
    // One second at a time: each tick starts the next one.
    for (let passed = 0; passed < ms; passed += SECOND) {
      await act(async () => vi.advanceTimersByTime(SECOND));
    }
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    check.mockReset().mockResolvedValue('continue');
    onReload.mockReset();
    onTimeout.mockReset();
    container = document.createElement('div');
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    vi.useRealTimers();
  });

  it('waits for nothing until told to', async () => {
    await mount();
    await tick(MINUTE);
    expect(watch.elapsed).toBeNull();
    expect(check).not.toHaveBeenCalled();
  });

  it('counts by the second and checks every 20 s, each time with the next label', async () => {
    await mount();
    await run(() => watch.start(0));
    expect(watch.label).toBe('Fetching…');
    await tick(19 * SECOND);
    expect(watch.elapsed).toBe(19 * SECOND);
    expect(check).not.toHaveBeenCalled();

    const labels: string[] = [];
    await tick(SECOND);
    labels.push(watch.label);
    for (let i = 0; i < 3; i++) {
      await tick(20 * SECOND);
      labels.push(watch.label);
    }
    expect(labels).toEqual(['🚬 Still fetching', '👀 👀 👀', 'Ping! Still not ready…', 'Fetching…']);
    expect(check).toHaveBeenCalledTimes(4);
  });

  it('keeps the count of a fetch that began earlier, to the millisecond', async () => {
    await mount();
    await run(() => watch.start(5 * MINUTE + 13_420));
    await tick(6 * SECOND);
    expect(check).not.toHaveBeenCalled();
    await tick(SECOND);
    expect(check).toHaveBeenCalledOnce();
    expect(watch.elapsed).toBe(5 * MINUTE + 20_420);
  });

  it('counts up to now for a fetch whose start is ahead of this clock', async () => {
    await mount();
    await run(() => watch.start(-5 * SECOND));
    await tick(24 * SECOND);
    expect(check).not.toHaveBeenCalled();
    await tick(SECOND);
    expect(check).toHaveBeenCalledOnce();
  });

  it('`start` begins the count anew, `join` leaves one under way, and `relabel` goes back to the first label', async () => {
    await mount();
    await run(() => watch.join(30 * SECOND));
    expect(watch.elapsed).toBe(30 * SECOND);
    await run(() => watch.join(0));
    expect(watch.elapsed).toBe(30 * SECOND);
    await tick(10 * SECOND);
    expect(watch.label).toBe('🚬 Still fetching');

    await run(() => watch.start(0));
    expect(watch.elapsed).toBe(0);
    expect(watch.label).toBe('🚬 Still fetching');
    await run(() => watch.relabel());
    expect(watch.label).toBe('Fetching…');
    await tick(20 * SECOND);
    expect(watch.label).toBe('🚬 Still fetching');
  });

  it('a check that found nothing to wait for stops the count', async () => {
    check.mockResolvedValue('stop');
    await mount();
    await run(() => watch.start(0));
    await tick(MINUTE);
    expect(check).toHaveBeenCalledOnce();
    expect(watch.elapsed).toBeNull();
    expect(onReload).not.toHaveBeenCalled();
    expect(onTimeout).not.toHaveBeenCalled();
  });

  it('a done fetch stands the count still and reloads once', async () => {
    check.mockResolvedValue('reload');
    await mount();
    await run(() => watch.start(0));
    await tick(11 * MINUTE);
    expect(check).toHaveBeenCalledOnce();
    expect(onReload).toHaveBeenCalledOnce();
    expect(watch).toMatchObject({ elapsed: 20 * SECOND, label: 'Reloading…' });
    expect(onTimeout).not.toHaveBeenCalled();
  });

  it('asks again on a page left and come back to, when the reload never came', async () => {
    check.mockResolvedValue('reload');
    const show = (mode: 'visible' | 'hidden') =>
      act(async () =>
        root.render(
          <Activity mode={mode}>
            <Probe />
          </Activity>,
        ),
      );
    await show('visible');
    await run(() => watch.start(0));
    await tick(30 * SECOND);
    expect(onReload).toHaveBeenCalledOnce();

    await show('hidden');
    await tick(MINUTE);
    expect(check).toHaveBeenCalledOnce();

    // The count stood still on a check that was due, so it runs at once.
    await show('visible');
    expect(check).toHaveBeenCalledTimes(2);
    expect(onReload).toHaveBeenCalledTimes(2);
  });

  it('a check that throws keeps its label until the next one answers', async () => {
    check.mockRejectedValueOnce(new Error('offline'));
    await mount();
    await run(() => watch.start(0));
    await tick(39 * SECOND);
    expect(watch.label).toBe('Checking…');
    await tick(SECOND);
    expect(check).toHaveBeenCalledTimes(2);
    expect(watch.label).toBe('🚬 Still fetching');
  });

  it.each([
    [false, 1],
    [true, 3],
  ])('with a check that never answers, `overlap: %s` makes %i in a minute', async (overlap, times) => {
    check.mockReturnValue(new Promise(() => {}));
    await mount({ overlap });
    await run(() => watch.start(0));
    await tick(MINUTE);
    expect(check).toHaveBeenCalledTimes(times);
    expect(watch.label).toBe('Checking…');
  });

  it.each([
    [false, 29],
    [true, 30],
  ])('gives up at 10 min, `checkAtTimeout: %s` after %i checks', async (checkAtTimeout, times) => {
    await mount({ checkAtTimeout });
    await run(() => watch.start(0));
    await tick(10 * MINUTE - SECOND);
    expect(onTimeout).not.toHaveBeenCalled();
    await tick(2 * MINUTE);
    expect(onTimeout).toHaveBeenCalledOnce();
    expect(check).toHaveBeenCalledTimes(times);
    expect(watch.elapsed).toBeNull();
  });

  it('stops at `stop`, and at an unmount', async () => {
    await mount();
    await run(() => watch.start(0));
    await tick(10 * SECOND);
    await run(() => watch.stop());
    await tick(MINUTE);
    expect(check).not.toHaveBeenCalled();

    await run(() => watch.start(0));
    act(() => root.unmount());
    await tick(MINUTE);
    expect(check).not.toHaveBeenCalled();
    root = createRoot(container);
  });
});
