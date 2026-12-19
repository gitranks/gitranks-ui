import { randomBytes } from 'node:crypto';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const ENV = {
  AUTH_GITHUB_CONTRIBUTE_ID: 'id',
  AUTH_GITHUB_CONTRIBUTE_SECRET: 'secret',
  CONTRIBUTE_GRANT_SEAL_KEYS: `k1:${randomBytes(32).toString('base64')}`,
};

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

  it('needs the app id, its secret and a key ring that parses', async () => {
    const isGrantAvailable = await load();
    expect(await isGrantAvailable(ENV)).toBe(true);
    expect(await isGrantAvailable({ ...ENV, AUTH_GITHUB_CONTRIBUTE_ID: undefined })).toBe(false);
    expect(await isGrantAvailable({ ...ENV, AUTH_GITHUB_CONTRIBUTE_SECRET: '' })).toBe(false);
    expect(await isGrantAvailable({ ...ENV, CONTRIBUTE_GRANT_SEAL_KEYS: undefined })).toBe(false);
    expect(await isGrantAvailable({ ...ENV, CONTRIBUTE_GRANT_SEAL_KEYS: 'k1:short' })).toBe(false);
  });

  describe('with AUTH_STORE=http', () => {
    const APP = { AUTH_GITHUB_CONTRIBUTE_ID: 'id', AUTH_GITHUB_CONTRIBUTE_SECRET: 'secret' };
    let now = 1_000_000;
    const clock = () => now;

    beforeEach(() => {
      vi.stubEnv('AUTH_STORE', 'http');
      now = 1_000_000;
    });

    it('asks the sign-in store, with no key ring here, and still needs the app id and secret', async () => {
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
