import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DRAFT_KEY, PAGE_PATH, SLUG } from './__fixtures__/pages';
import { answersOf, NOT_FOUND, PAGE } from '@/__fixtures__/proxy-answers';

vi.mock('server-only', () => ({}));
const { findingsStateOf, findingsDraftOf } = vi.hoisted(() => ({ findingsStateOf: vi.fn(), findingsDraftOf: vi.fn() }));
vi.mock('./address-gate', () => ({ findingsStateOf, findingsDraftOf }));

const { findingsSection } = await import('./proxy-rules');
const answerTo = answersOf(findingsSection);

const DRAFT = `/findings/draft/${DRAFT_KEY}`;
const REPORT = '/findings/monthly/2026-11';
const WAIT = { kind: 'gone', path: '/findings/wait', status: 503, retryAfter: 60 };
const isPublic = (...selfCanonical: string[]) => ({ kind: 'public', selfCanonical });
const nothingAsked = () => {
  expect(findingsStateOf).not.toHaveBeenCalled();
  expect(findingsDraftOf).not.toHaveBeenCalled();
};

beforeEach(() => {
  vi.stubEnv('FINDINGS_PAGES', 'pages');
  findingsStateOf.mockReset().mockResolvedValue(isPublic());
  findingsDraftOf.mockReset().mockResolvedValue('there');
});
afterEach(() => vi.unstubAllEnvs());

const FILE = `/findings/files/${'ab'.repeat(32)}.csv`;
const SITEMAP = '/sitemaps/findings/sitemap.xml';
const PATHS = [
  ...['/findings', '/findings.md', '/findings/feed.xml', '/findings/wait', '/%66indings', '/%66indings/wait'],
  ...[PAGE_PATH, `${PAGE_PATH}.md`, `${PAGE_PATH}-7k2x`, `${PAGE_PATH}/`, REPORT, DRAFT, FILE, SITEMAP],
];

describe('while the pages are off', () => {
  it.each([undefined, '', 'lists', 'page'])('every address is a 404 and nothing is asked: %j', async (value) => {
    vi.stubEnv('FINDINGS_PAGES', value);
    for (const path of PATHS) expect(await answerTo(path), path).toEqual(NOT_FOUND);
    nothingAsked();
  });

  it.each(['CONTENT_ENGINE_HOLD', 'NEXT_PUBLIC_CONTENT_ENGINE_HOLD'])(
    'and so it is while they are on and held: %s',
    async (hold) => {
      vi.stubEnv('FINDINGS_PAGES', 'pages,lists');
      vi.stubEnv(hold, 'on');
      for (const path of PATHS) expect(await answerTo(path), path).toEqual(NOT_FOUND);
      nothingAsked();
    },
  );
});

describe('a data file and the sitemap', () => {
  const itself = (path: string) => ({ kind: 'show', path, cache: 'route' });

  it('are answered by their own routes, which say who may keep the answer', async () => {
    expect(await answerTo(FILE)).toEqual(itself(FILE));
    expect(await answerTo(`${FILE}?a=1`)).toEqual(itself(`${FILE}?a=1`));
    vi.stubEnv('FINDINGS_PAGES', 'pages,lists');
    expect(await answerTo(SITEMAP)).toEqual(itself(SITEMAP));
    nothingAsked();
  });

  it('the sitemap is a 404 while the lists are off', async () => {
    expect(await answerTo(SITEMAP)).toEqual(NOT_FOUND);
  });
});

it('a spelling the router reads as one of them, and no rule knows, is a 404', async () => {
  for (const path of ['/%66indings', '/%66indings/wait']) expect(await answerTo(path), path).toEqual(NOT_FOUND);
});

describe.each([PAGE_PATH, `${PAGE_PATH}-7k2x`, REPORT, `${REPORT}-7k2x`])("a page's address, %s", (path) => {
  it('is the notice with a 410 once the page is withdrawn, on the day it was', async () => {
    findingsStateOf.mockResolvedValue({ kind: 'withdrawn', at: '2026-12-14T09:20:11.000Z' });
    const key = path.replace('-7k2x', '').split('/').at(-1);
    expect(await answerTo(path)).toEqual({ kind: 'gone', path: `/findings/gone/2026-12-14/${key}`, status: 410 });
  });

  it('is a 404 when the API says that nothing is there', async () => {
    findingsStateOf.mockResolvedValue({ kind: 'none' });
    expect(await answerTo(path)).toEqual(NOT_FOUND);
  });

  it('is a 503 for a minute when the state could not be read: not a 404, and not the page', async () => {
    findingsStateOf.mockResolvedValue({ kind: 'unread' });
    expect(await answerTo(path)).toEqual(WAIT);
  });

  it("asks for the page's own address, whatever the ending", async () => {
    await answerTo(path);
    expect(findingsStateOf).toHaveBeenCalledExactlyOnceWith(path.replace('-7k2x', ''));
  });
});

it('two pages withdrawn on one day share no copy of the notice, whose source would name the first at the second', async () => {
  findingsStateOf.mockResolvedValue({ kind: 'withdrawn', at: '2026-12-14T09:20:11.000Z' });
  const other = 'followers-poland-2026-11-k3f7q2ma';
  const shown = [await answerTo(PAGE_PATH), await answerTo(`/findings/${other}`)].map((answer) =>
    JSON.stringify(answer),
  );
  expect(shown[0]).not.toContain(other);
  expect(shown[1]).not.toContain(SLUG);
});

describe('a public page', () => {
  it('is itself at its own address', async () => {
    expect(await answerTo(PAGE_PATH)).toEqual(PAGE);
    expect(await answerTo(REPORT)).toEqual(PAGE);
  });

  it('is shown from its own address at one with an ending', async () => {
    findingsStateOf.mockResolvedValue(isPublic('9zzz'));
    expect(await answerTo(`${PAGE_PATH}-7k2x`)).toEqual({ kind: 'show', path: PAGE_PATH, cache: 'session' });
  });

  it('is a page of its own, kept out of search, at an ending it names', async () => {
    findingsStateOf.mockResolvedValue(isPublic('9zzz', '7k2x'));
    expect(await answerTo(`${PAGE_PATH}-7k2x`)).toEqual({
      kind: 'show',
      path: `/findings/self/${SLUG}/7k2x`,
      cache: 'session',
      headers: { 'X-Robots-Tag': 'noindex' },
    });
    expect(await answerTo(PAGE_PATH)).toEqual(PAGE);
  });

  it('leads a slash at the end to the one address, and asks nothing', async () => {
    expect(await answerTo(`${PAGE_PATH}/?a=1`)).toEqual({
      kind: 'moved',
      path: PAGE_PATH,
      status: 308,
      keepSearch: true,
    });
    nothingAsked();
  });
});

describe('a draft', () => {
  it('is its page while it is there, a 404 when it is not, and a 503 when that could not be read', async () => {
    expect(await answerTo(DRAFT)).toEqual(PAGE);
    findingsDraftOf.mockResolvedValue('none');
    expect(await answerTo(DRAFT)).toEqual(NOT_FOUND);
    findingsDraftOf.mockResolvedValue('unread');
    expect(await answerTo(DRAFT)).toEqual(WAIT);
    expect(findingsDraftOf).toHaveBeenCalledWith(DRAFT_KEY);
    expect(findingsStateOf).not.toHaveBeenCalled();
  });
});

describe('the lists, while they are on', () => {
  beforeEach(() => vi.stubEnv('FINDINGS_PAGES', 'pages,lists'));

  it('the index is a view of its own while the API answers for it, and a 503 when it does not', async () => {
    findingsStateOf.mockResolvedValue({ kind: 'list' });
    expect(await answerTo('/findings')).toEqual({ kind: 'show', path: '/findings/list/all', cache: 'session' });
    expect(findingsStateOf).toHaveBeenCalledExactlyOnceWith('/findings');
    findingsStateOf.mockResolvedValue({ kind: 'unread' });
    expect(await answerTo('/findings')).toEqual(WAIT);
    findingsStateOf.mockResolvedValue({ kind: 'none' });
    expect(await answerTo('/findings')).toEqual(NOT_FOUND);
    expect(await answerTo('/findings/')).toEqual({ kind: 'moved', path: '/findings', status: 308, keepSearch: true });
  });

  it.each([PAGE_PATH, REPORT])("a page's text copy answers as the page does: %s", async (path) => {
    const key = path.split('/').at(-1);
    expect(await answerTo(`${path}.md`)).toEqual({ kind: 'show', path: `/findings/text/${key}`, cache: 'session' });
    expect(findingsStateOf).toHaveBeenCalledExactlyOnceWith(path);
    findingsStateOf.mockResolvedValue({ kind: 'withdrawn', at: null });
    expect(await answerTo(`${path}.md`)).toMatchObject({ kind: 'gone', status: 410 });
    findingsStateOf.mockResolvedValue({ kind: 'none' });
    expect(await answerTo(`${path}.md`)).toEqual(NOT_FOUND);
    findingsStateOf.mockResolvedValue({ kind: 'unread' });
    expect(await answerTo(`${path}.md`)).toEqual(WAIT);
  });

  it("the index's copy and the feed go to their routes, which say themselves when there is no list", async () => {
    expect(await answerTo('/findings.md')).toEqual({ kind: 'show', path: '/findings/text/all', cache: 'session' });
    expect(await answerTo('/findings/feed.xml')).toEqual(PAGE);
    nothingAsked();
  });

  it('their inner views and any other address are a 404 told without a read', async () => {
    for (const path of ['/findings/list/all', '/findings/text/all', `${PAGE_PATH}-7k2x.md`, '/findings/feed.xml/']) {
      expect(await answerTo(path), path).toEqual(NOT_FOUND);
    }
    nothingAsked();
  });

  it('do nothing without the pages', async () => {
    vi.stubEnv('FINDINGS_PAGES', 'lists');
    for (const path of ['/findings', '/findings.md', '/findings/feed.xml', PAGE_PATH]) {
      expect(await answerTo(path), path).toEqual(NOT_FOUND);
    }
  });
});

describe('any other address', () => {
  it.each([
    '/findings',
    '/findings/',
    '/findings.md',
    `/findings/gone/2026-12-14/${SLUG}`,
    '/findings/wait',
    `/findings/self/${SLUG}/7k2x`,
    '/findings/draft/x',
    `${DRAFT}/`,
    '/findings/monthly',
    `${PAGE_PATH}.md`,
    '/findings/feed.xml',
    '/findings/rust-stars-2026-11',
  ])('%s is a 404 told without a read', async (path) => {
    expect(await answerTo(path)).toEqual(NOT_FOUND);
    nothingAsked();
  });
});
