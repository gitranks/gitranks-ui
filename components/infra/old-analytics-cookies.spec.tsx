// @vitest-environment jsdom
import { readFileSync } from 'node:fs';

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';

import { OldAnalyticsCookies } from './old-analytics-cookies';
import { analyticsCookieRemovals } from '@/lib/shell/old-analytics-cookies';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

it("removes Google Analytics' cookies on the host and each domain above it, and no other cookie", () => {
  expect(analyticsCookieRemovals('_ga=GA1.1.5; theme=dark; _ga_ABC123=x; _gallery=1', 'www.gitranks.com')).toEqual(
    ['_ga', '_ga_ABC123'].flatMap((name) => [
      `${name}=; path=/; max-age=0`,
      `${name}=; path=/; max-age=0; domain=www.gitranks.com`,
      `${name}=; path=/; max-age=0; domain=gitranks.com`,
    ]),
  );
});

it('does so when the site opens', async () => {
  // biome-ignore lint/suspicious/noDocumentCookie: as the browser holds them.
  for (const cookie of ['_ga=GA1.1.5', '_ga_ABC123=x', 'gr_last_bar=learn']) document.cookie = cookie;
  await act(async () => createRoot(document.createElement('div')).render(<OldAnalyticsCookies />));
  expect(document.cookie).toBe('gr_last_bar=learn');
});

it('is on every page: the root layout holds it', () => {
  expect(readFileSync('app/layout.tsx', 'utf8')).toContain('<OldAnalyticsCookies />');
});
