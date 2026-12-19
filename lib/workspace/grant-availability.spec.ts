import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

/** A fresh module: nothing kept from another test's answer. */
const load = async () => {
  vi.resetModules();
  return (await import('./grant-availability')).isGrantAvailable;
};

describe('isGrantAvailable', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  describe('the sign-in store', () => {
    const APP = { AUTH_GITHUB_CONTRIBUTE_ID: 'id', AUTH_GITHUB_CONTRIBUTE_SECRET: 'secret' };
    let now = 1_000_000;
    const clock = () => now;

    beforeEach(() => {
      now = 1_000_000;
    });

    it('is asked, and the app id and secret are still needed here', async () => {
      const isGrantAvailable = await load();
      const ask = vi.fn(async () => true);

      expect(await isGrantAvailable(APP, ask, clock)).toBe(true);
      expect(await isGrantAvailable({ ...APP, AUTH_GITHUB_CONTRIBUTE_ID: undefined }, ask, clock)).toBe(false);
      expect(ask).toHaveBeenCalledOnce();
    });

    it('keeps the answer 5 minutes, and asks once for calls made together', async () => {
      const isGrantAvailable = await load();
      const ask = vi.fn(async () => false);

      expect(await Promise.all([isGrantAvailable(APP, ask, clock), isGrantAvailable(APP, ask, clock)])).toEqual([
        false,
        false,
      ]);
      now += 5 * 60_000 - 1;
      expect(await isGrantAvailable(APP, ask, clock)).toBe(false);
      expect(ask).toHaveBeenCalledOnce();

      ask.mockResolvedValue(true);
      now += 1;
      expect(await isGrantAvailable(APP, ask, clock)).toBe(true);
      expect(ask).toHaveBeenCalledTimes(2);
    });

    it('reads a store that does not answer as unavailable, and asks again a minute later', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      const isGrantAvailable = await load();
      const ask = vi.fn().mockRejectedValueOnce(new Error('timed out')).mockResolvedValue(true);

      expect(await isGrantAvailable(APP, ask, clock)).toBe(false);
      now += 59_999;
      expect(await isGrantAvailable(APP, ask, clock)).toBe(false);
      now += 1;
      expect(await isGrantAvailable(APP, ask, clock)).toBe(true);
      expect(ask).toHaveBeenCalledTimes(2);
    });
  });
});
