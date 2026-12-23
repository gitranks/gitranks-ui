import { describe, expect, it } from 'vitest';

import { noStoreJson, refusedStatus, signedOut } from './respond';

describe('noStoreJson', () => {
  it('answers the body with its status, never kept', async () => {
    const response = noStoreJson({ a: 1 }, 404);
    expect(response.status).toBe(404);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(await response.json()).toEqual({ a: 1 });
    expect(noStoreJson(null).status).toBe(200);
  });
});

describe('refusedStatus', () => {
  it('turns a 401 of the API into a 502 and passes any other status on', () => {
    expect([400, 401, 403, 404, 410, 429, 500, 503].map(refusedStatus)).toEqual([
      400, 502, 403, 404, 410, 429, 500, 503,
    ]);
  });
});

describe('signedOut', () => {
  it('refuses with 401, never kept', async () => {
    const response = signedOut();
    expect(response.status).toBe(401);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(await response.json()).toEqual({ message: 'Not authenticated' });
  });
});
