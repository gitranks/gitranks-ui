import { expect, it } from 'vitest';

import { withPolicy } from './respond';

it('adds to what a response varies by and to its cookies, and sets the other headers', () => {
  const response = new Response(null, { headers: { 'set-cookie': 'a=1', vary: 'RSC', 'cache-control': 'public' } });
  withPolicy(response, {
    cacheControl: 'private, no-cache',
    setCookie: 'b=2',
    pageHeaders: { Link: '<x>', Vary: 'Accept' },
  });
  expect(response.headers.getSetCookie()).toEqual(['a=1', 'b=2']);
  expect(response.headers.get('vary')).toBe('RSC, Accept');
  expect(response.headers.get('cache-control')).toBe('private, no-cache');
  expect(response.headers.get('link')).toBe('<x>');
});
