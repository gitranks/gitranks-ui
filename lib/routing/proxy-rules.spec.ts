import { describe, expect, it } from 'vitest';

import { GLOBAL_RULES, siteSection } from './proxy-rules';
import { HINT, NOT_FOUND, PAGE, requestOf, SESSION } from '@/__fixtures__/proxy-answers';
import { routeStateOf } from '@/lib/proxy/rules';

/** What the global rules and the site's section answer, as the proxy asks them. */
const answer = (path: string, cookie?: string) =>
  routeStateOf(requestOf(path, { cookie }), GLOBAL_RULES, [siteSection]);

/** The 404 that is the same for everyone. */
const IMPOSSIBLE = { kind: 'missing', store: true };
const drawnAt = (path: string) => ({ kind: 'show', path, cache: 'session' });

describe('an address that can name nothing', () => {
  it.each([
    '/by/stars/99999',
    '/repo/facebook/react/overview',
    '/repo/facebook/react/Used-By',
    '/repo/facebook/react/used-by/x',
    '/packages/npm/downloads',
    '/packages/npm/downloads/0',
    '/packages/npm/downloads/52',
    '/packages/npm/stars/1',
    '/packages/cargo/downloads/1',
    '/package/cargo/serde',
    '/package/pypi/zope/interface',
    '/package/pypi/-x',
    '/package/npm/.env',
    '/package/npm/_private',
    '/package/npm/a%20b',
    '/package/npm/@types',
    '/package/npm/react/extra',
    `/package/npm/${'x'.repeat(215)}`,
    '/profile/wp-login.php',
    '/profile/-dash',
    '/profile/a_b/ranks',
    // The path a profile's chosen picture is drawn at, asked for by itself, and a login no one can have.
    '/profile/octocat/shared/country-s/dark',
    '/profile/-x?card=tier',
    '/org/.env',
    '/org/x'.padEnd(45, 'x'),
    '/repo/x/a%20b',
    '/repo/-x/y',
    '/repo/x',
    '/insights/_',
    '/insights/123',
    '/insights/6650f0c2a1b2c3d4e5f6071z',
  ])('answers %s with the 404, whoever asks', async (path) => {
    for (const cookie of [undefined, SESSION]) expect(await answer(path, cookie)).toEqual(IMPOSSIBLE);
  });

  it.each([
    '/profile/torvalds/ranks',
    '/org/vercel',
    '/insights/6650F0C2A1B2C3D4E5F60718',
    '/package/npm/react',
    '/package/npm/@types/node',
    '/packages',
    '/packages/npm',
    '/packages/npm/downloads/1',
    '/packages/npm/dependents-stars/51',
    '/packages/npm/dependents/2',
    '/methodology/packages',
    '/repo/facebook/react/used-by',
    '/repo/facebook/react/used-by/',
    '/repo/facebook/react/contributors',
  ])('is not %s, which goes on to its page for everyone', async (path) => {
    for (const cookie of [undefined, SESSION]) expect(await answer(path, cookie)).toEqual(PAGE);
  });
});

describe('old builder links', () => {
  it.each([
    ['/badge/builder/torvalds', '/badge/builder?user=torvalds&badge=rank&extra=none&scheme=classic&logo=0'],
    [
      '/badge/builder/torvalds?ranking=c&type=percentile&meta=monthly-change',
      '/badge/builder?user=torvalds&badge=rank&extra=top&by=contributions&scheme=classic&logo=0',
    ],
    [
      '/badge/builder?ranking=f&context=country&type=tier',
      '/badge/builder?user=&badge=tier&by=followers&scope=country&scheme=classic&logo=0',
    ],
    [
      '/badge/builder/octo-dev?type=position&meta=goal-top-10&labelBgColor=%23111111&label=my%20rank',
      '/badge/builder?user=octo-dev&badge=rank&extra=goal&scheme=custom&left=%23111111&right=%232282c2&logo=0&label=my+rank',
    ],
    [
      '/badge/builder/torvalds/?cornerStyle=squared',
      '/badge/builder?user=torvalds&badge=rank&extra=none&scheme=classic&logo=0',
    ],
  ])('sends %s to the new builder with its choices mapped, whoever asks', async (path, to) => {
    for (const cookie of [undefined, SESSION]) {
      expect(await answer(path, cookie)).toEqual({
        kind: 'moved',
        path: to,
        status: 308,
        keepSearch: false,
        store: true,
      });
    }
  });

  it.each([
    '/badge/builder',
    '/badge/builder/',
    '/badge/builder?user=torvalds',
    '/badge/builder?repo=',
    '/badge/builder?user=torvalds&badge=rank&extra=top&scheme=night&step=embed',
    '/badge/builder?org=vercel&badge=contributors-wall&order=newest&rows=2',
    '/badge/gallery?type=tier',
    '/badges/torvalds/stars-rank.svg',
  ])('leaves the new builder link %s alone', async (path) => {
    expect(await answer(path)).toEqual(PAGE);
  });
});

it("sends a package's scope spelled `%40` to the page's one address, with the query", async () => {
  expect(await answer('/package/npm/%40types/node?tab=versions')).toEqual({
    kind: 'moved',
    path: '/package/npm/@types/node',
    status: 308,
    keepSearch: true,
    store: true,
  });
});

describe("a repository's own page", () => {
  it('is drawn at its tabbed Overview, the query of an RSC or prefetch request kept', async () => {
    for (const cookie of [undefined, HINT, SESSION]) {
      for (const path of ['/repo/facebook/react', '/repo/facebook/react/']) {
        expect(await answer(path, cookie), path).toEqual(drawnAt('/repo/facebook/react/overview'));
      }
    }
    for (const repo of ['/repo/react/react', '/repo/x/.github']) {
      expect(await answer(repo), repo).toEqual(drawnAt(`${repo}/overview`));
    }
    expect(await answer('/repo/facebook/react?_rsc=1x2y3', SESSION)).toEqual(
      drawnAt('/repo/facebook/react/overview?_rsc=1x2y3'),
    );
  });

  it('is the only one: never its tabs, nor a path that is not a repository', async () => {
    for (const path of ['/repo/facebook/react/used-by', '/repo/facebook/react/contributors', '/repos/1']) {
      expect(await answer(path), path).toEqual(PAGE);
    }
    for (const path of ['/repo/facebook', '/repos/facebook/react', '/repo//react']) {
      expect((await answer(path)).kind, path).not.toBe('show');
    }
  });
});

describe("a profile's link that chose its picture", () => {
  it('is the profile drawn with that picture in its preview', async () => {
    const link = '/profile/octocat?card=country-s&theme=dark';
    for (const cookie of [undefined, SESSION]) {
      expect(await answer(link, cookie)).toEqual(
        drawnAt('/profile/octocat/shared/country-s/dark?card=country-s&theme=dark'),
      );
    }
  });

  it('is the plain profile when it chooses nothing', async () => {
    expect(await answer('/profile/octocat?card=nope')).toEqual(PAGE);
  });
});

describe('the admin pages', () => {
  it.each(['/admin/unsung-hero', '/admin/unsung-hero/', '/admin', '/admin/anything'])(
    '%s is the 404 without a session, the hint alone too, and goes on with one',
    async (path) => {
      for (const cookie of [undefined, HINT]) expect(await answer(path, cookie)).toEqual(NOT_FOUND);
      expect(await answer(path, SESSION)).toEqual(PAGE);
    },
  );

  it('a path that only starts with "admin" is not touched', async () => {
    expect(await answer('/administrators')).toEqual(PAGE);
  });
});
