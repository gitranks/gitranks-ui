import { afterEach, describe, expect, it, vi } from 'vitest';

import { newsletterSection } from './proxy-rules';
import { answersOf, NOT_FOUND, PAGE, requestOf, SESSION } from '@/__fixtures__/proxy-answers';

const answer = answersOf(newsletterSection);
const PATHS = [
  '/newsletter',
  '/newsletter/',
  '/newsletter?utm_source=x',
  '/%6eewsletter',
  '/newsletter.rsc',
  '/api/newsletter/state',
  '/api/newsletter/subscribe',
  '/api/newsletter/unsubscribe',
];

afterEach(() => vi.unstubAllEnvs());

describe("the weekly email's addresses", () => {
  it.each([
    ['the switch unset', { NEXT_PUBLIC_NEWSLETTER: undefined }],
    ['a value the switch does not know', { NEXT_PUBLIC_NEWSLETTER: 'everyone' }],
    ['the switch set and the hold on', { NEXT_PUBLIC_NEWSLETTER: 'all', CONTENT_ENGINE_HOLD: 'on' }],
    ['the hold on in the build alone', { NEXT_PUBLIC_NEWSLETTER: 'all', NEXT_PUBLIC_CONTENT_ENGINE_HOLD: 'on' }],
  ])('are the 404 of an address the site does not have, to everyone and every method: %s', async (_name, env) => {
    for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
    for (const path of PATHS) {
      for (const asked of [{}, { cookie: SESSION }, { method: 'HEAD' }, { method: 'POST' }]) {
        expect(await answer(path, asked), path).toEqual(NOT_FOUND);
      }
    }
  });

  it.each(['signed_in', 'all'])('are themselves once the email is offered: %s', async (value) => {
    vi.stubEnv('NEXT_PUBLIC_NEWSLETTER', value);
    for (const path of PATHS) expect(await answer(path, { method: 'POST' }), path).toEqual(PAGE);
  });

  it('are no other address', () => {
    const owns = (path: string) => newsletterSection.owns(requestOf(path).nextUrl);
    for (const path of PATHS) expect(owns(path), path).toBe(true);
    for (const path of ['/', '/newsletters', '/insights/newsletter', '/api/newsletters', '/%E0%A4%A']) {
      expect(owns(path), path).toBe(false);
    }
  });
});
