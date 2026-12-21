import { describe, expect, it, vi } from 'vitest';

import { SECTIONS } from './proxy-sections';
import { GOLDEN } from '@/__fixtures__/proxy-golden';

vi.mock('server-only', () => ({}));

/** A path in the other spellings the router or a rule may read as the same page. */
const spellingsOf = (path: string): string[] => {
  const [pathname, query = ''] = path.split(/(?=\?)/);
  const encoded = pathname.replace(
    /^(\/+)(\w)/,
    (_, slashes, first) => `${slashes}%${first.charCodeAt(0).toString(16)}`,
  );
  return [pathname, `${pathname}/`, `/${pathname}`, `${pathname}.md`, pathname.toUpperCase(), encoded].map(
    (spelling) => `${spelling}${query}`,
  );
};

const URLS = [
  ...new Set(
    Object.values(GOLDEN)
      .flat()
      .flatMap(({ path }) => spellingsOf(path)),
  ),
].map((path) => new URL(`https://gitranks.com${path}`));

const ownersOf = (url: URL) => SECTIONS.filter(({ owns }) => owns(url)).map(({ name }) => name);

describe("the proxy's sections", () => {
  it('own no address twice, in any spelling, over the whole golden corpus', () => {
    const twice = URLS.map((url) => [url.href, ownersOf(url)] as const).filter(([, names]) => names.length > 1);
    expect(twice).toEqual([]);
  });

  it('each own some of it', () => {
    const owned = new Set(URLS.flatMap(ownersOf));
    expect([...owned].sort()).toEqual(SECTIONS.map(({ name }) => name).sort());
  });

  it.each([
    ['/contribute/answer/n123', ['workspace']],
    ['/contribute/answer', ['contribute']],
    ['/contribute.md', ['contribute']],
    ['/%63ontribute/issues', ['contribute']],
    ['/learn.md', ['learn']],
    ['/interviews.md', ['interviews']],
    ['/build/kv-store', []],
    ['/package/npm/react', []],
    ['/', []],
  ])('%s is of %j', (path, names) => {
    expect(ownersOf(new URL(`https://gitranks.com${path}`))).toEqual(names);
  });
});
