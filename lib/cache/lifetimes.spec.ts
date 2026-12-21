import { describe, expect, it } from 'vitest';

import nextConfig from '@/next.config';

/** The specs of the reads check a lifetime by its name alone; what each name means is checked here. */
describe('the named lifetimes of cached data', () => {
  it('are these, in seconds', () => {
    expect(nextConfig.cacheLife).toEqual({
      hourly: { stale: 300, revalidate: 3_600, expire: 86_400 },
      quarterHour: { stale: 300, revalidate: 900, expire: 86_400 },
      tenMinutes: { stale: 60, revalidate: 600, expire: 86_400 },
      fiveMinutes: { stale: 300, revalidate: 300, expire: 3_600 },
      twoMinutes: { stale: 60, revalidate: 120, expire: 300 },
      oneMinuteThenStale: { stale: 60, revalidate: 60, expire: 120 },
      oneMinute: { stale: 60, revalidate: 60, expire: 60 },
    });
  });
});
