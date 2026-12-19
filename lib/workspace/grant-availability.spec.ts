import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

/** A fresh module: nothing kept from another test's answer. */
const load = async () => {
  vi.resetModules();
  delete (globalThis as Record<symbol, unknown>)[Symbol.for('gitranks-ui.grantAvailability')];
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

    it('reads the app id and secret from the env it is given', async () => {
      vi.stubEnv('AUTH_GITHUB_CONTRIBUTE_ID', 'id');
      vi.stubEnv('AUTH_GITHUB_CONTRIBUTE_SECRET', 'secret');
      const isGrantAvailable = await load();
      const ask = vi.fn(async () => true);

      expect(await isGrantAvailable({}, ask, clock)).toBe(false);
      expect(ask).not.toHaveBeenCalled();
    });

    it('keeps the answer on the process, shared by every copy of the module', async () => {
      const ask = vi.fn(async () => true);
      expect(await (await load())(APP, ask, clock)).toBe(true);

      vi.resetModules();
      const again = (await import('./grant-availability')).isGrantAvailable;
      expect(await again(APP, ask, clock)).toBe(true);
      expect(ask).toHaveBeenCalledOnce();
    });

    it('asks the sign-in store, and still needs the app id and secret here', async () => {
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
