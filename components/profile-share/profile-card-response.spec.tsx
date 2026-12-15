import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const { drawProfileCard, profileCardResponse } = await import('./profile-card-response');
const { ProfileShareCard } = await import('./profile-share-card');

import {
  globalFacts,
  longFacts,
  numbersOneFacts,
  numbersThreeFacts,
  tierFacts,
} from '@/lib/profile-share/__fixtures__/share-card';
import { profileCardPath } from '@/lib/profile-share/paths';
import { type ShareCard, type ShareCardFacts, shareCardOf, shareCardUrlOf } from '@/lib/profile-share/share-card';
import type { ShareCardRead } from '@/lib/profile-share/share-card.data';

const reading =
  (facts: ShareCardFacts | null, extra: Partial<ShareCardRead> = {}) =>
  async (): Promise<ShareCardRead> => ({ facts, failed: false, ...extra });
const png = async () => new Uint8Array([1, 2, 3]);
const cardOf = (facts: ShareCardFacts) => shareCardOf(facts) as ShareCard;
const versionOf = (card: ShareCard) => shareCardUrlOf(card).slice(shareCardUrlOf(card).indexOf('?'));

/** A PNG's width and height, from its header. */
const sizeOf = (bytes: Uint8Array) => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
};

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("a profile's share picture", () => {
  it('draws the login, the lead, the next fact, the counts and the address, with no brand row above', () => {
    expect(text(renderToStaticMarkup(<ProfileShareCard card={cardOf(globalFacts)} avatar={null} />))).toBe(
      'minh-nguyen #850 in the world by stars of 1.2M developers #3 in Vietnam by stars · of 41,200 developers ' +
        '18.4k stars · 2,310 contribution stars · 1,204 followers gitranks gitranks.com/profile/minh-nguyen',
    );
    expect(text(renderToStaticMarkup(<ProfileShareCard card={cardOf(tierFacts)} avatar={null} />))).toContain(
      'ana-souza Expert top 8% by contributions of 860,000 developers 412 stars',
    );
  });

  it('draws the numbers card as figures, with its top language and no counts row', () => {
    const html = text(renderToStaticMarkup(<ProfileShareCard card={cardOf(numbersThreeFacts)} avatar={null} />));
    expect(html).toBe(
      'tomas-novak 412 stars 37 contribution stars 120 followers Top language: TypeScript gitranks gitranks.com/profile/tomas-novak',
    );
    const one = renderToStaticMarkup(<ProfileShareCard card={cardOf(numbersOneFacts)} avatar={null} />);
    expect(one).toContain('font-size:140px');
    expect(text(one)).not.toContain('Top language');
  });

  it('is the same picture in dark, in the dark colours alone', () => {
    const draw = (theme: 'light' | 'dark') =>
      renderToStaticMarkup(<ProfileShareCard card={shareCardOf(globalFacts, { theme }) as ShareCard} avatar={null} />);
    expect(text(draw('dark'))).toBe(text(draw('light')));
    expect(draw('dark')).toContain('#18181b');
    expect(draw('light')).not.toContain('#18181b');
    expect(draw('dark')).not.toMatch(/#fff(?:fff)?\b/i);
  });

  it('draws the avatar it is given, a grey disk without one', () => {
    const avatar = 'data:image/png;base64,AAAA';
    expect(renderToStaticMarkup(<ProfileShareCard card={cardOf(globalFacts)} avatar={avatar} />)).toContain(
      `src="${avatar}"`,
    );
    expect(renderToStaticMarkup(<ProfileShareCard card={cardOf(globalFacts)} avatar={null} />)).not.toContain('<img');
  });

  it('is drawn at 1200 × 630, the longest login too, fetching the avatar a little over its size', async () => {
    const fetched = vi.fn(async () => new Response('nope', { status: 404 }));
    vi.stubGlobal('fetch', fetched);
    expect(sizeOf(await drawProfileCard(cardOf(globalFacts)))).toEqual({ width: 1200, height: 630 });
    expect(String((fetched.mock.calls[0] as unknown[])[0])).toBe(
      'https://avatars.githubusercontent.com/u/1001?v=4&s=80',
    );
    expect(sizeOf(await drawProfileCard(cardOf(longFacts)))).toEqual({ width: 1200, height: 630 });
    expect(sizeOf(await drawProfileCard(cardOf(numbersThreeFacts)))).toEqual({ width: 1200, height: 630 });
  }, 30_000);
});

describe('the picture’s address', () => {
  it('draws under the stored login and its version, kept as a lesson picture is', async () => {
    const card = cardOf(globalFacts);
    let drawn: ShareCard | null = null;
    const response = await profileCardResponse('minh-nguyen', versionOf(card), reading(globalFacts), async (c) => {
      drawn = c;
      return png();
    });
    expect(response.status).toBe(200);
    expect(drawn).toEqual(card);
    expect(response.headers.get('content-type')).toBe('image/png');
    expect(response.headers.get('cache-control')).toBe('public, max-age=300');
    expect(response.headers.get('cloudflare-cdn-cache-control')).toBe('max-age=600');
  });

  it('sends any other query, and another spelling of the login, to its current address, kept nowhere', async () => {
    const url = shareCardUrlOf(cardOf(globalFacts));
    const version = versionOf(cardOf(globalFacts));
    for (const [login, search] of [
      ['minh-nguyen', ''],
      ['minh-nguyen', '?v=old'],
      ['minh-nguyen', `${version}&x=1`],
      ['minh-nguyen', `?x=1&${version.slice(1)}`],
      // The automatic lead by name, and leads this profile does not have.
      ['minh-nguyen', `?lead=global-s&${version.slice(1)}`],
      ['minh-nguyen', `?lead=global-f&${version.slice(1)}`],
      ['minh-nguyen', '?lead=lang:Rust'],
      ['minh-nguyen', `?theme=light&${version.slice(1)}`],
      ['Minh-Nguyen', version],
    ]) {
      const response = await profileCardResponse(login, search, reading(globalFacts), png);
      expect(response.status, `${login}${search}`).toBe(308);
      expect(response.headers.get('location')).toBe(url);
      expect(response.headers.get('cache-control')).toBe('private, no-store');
    }
  });

  it('draws a chosen lead and dark under their own address, and sends the rest there', async () => {
    for (const choice of [{ lead: 'country-s' }, { theme: 'dark' }, { lead: 'numbers', theme: 'dark' }]) {
      const card = shareCardOf(globalFacts, choice) as ShareCard;
      let drawn: ShareCard | null = null;
      const response = await profileCardResponse('minh-nguyen', versionOf(card), reading(globalFacts), async (c) => {
        drawn = c;
        return png();
      });
      expect(response.status).toBe(200);
      expect(drawn).toEqual(card);

      // What the dialog asks for, with no version; and the automatic picture's version under the choice.
      const bare = profileCardPath('minh-nguyen', { lead: card.chosen, theme: card.theme });
      const search = bare.slice(bare.indexOf('?'));
      for (const asked of [search, `${search}&${versionOf(cardOf(globalFacts)).slice(1)}`]) {
        const sent = await profileCardResponse('minh-nguyen', asked, reading(globalFacts), png);
        expect([sent.status, sent.headers.get('location')], asked).toEqual([308, shareCardUrlOf(card)]);
      }
    }
  });

  it('is not found for no profile, a profile with no count, and anything that is not a login', async () => {
    for (const [login, read] of [
      ['minh-nguyen', reading(null)],
      ['jo', reading({ ...numbersOneFacts, s: 0 })],
      ['not a login', reading(globalFacts)],
    ] as const) {
      const response = await profileCardResponse(login, '?v=x', read, png);
      expect([response.status, response.headers.get('cache-control')], login).toEqual([404, 'private, no-store']);
    }
  });

  it('answers 503 for a minute when the facts or the drawing fail, never a broken picture', async () => {
    const failed = await profileCardResponse('minh-nguyen', '?v=x', reading(null, { failed: true }), png);
    expect([failed.status, failed.headers.get('retry-after'), failed.headers.get('cache-control')]).toEqual([
      503,
      '60',
      'private, no-store',
    ]);
    const thrown = await profileCardResponse(
      'minh-nguyen',
      '?v=x',
      async () => {
        throw new Error('down');
      },
      png,
    );
    expect(thrown.status).toBe(503);
    vi.spyOn(console, 'error').mockImplementationOnce(() => undefined);
    const broken = await profileCardResponse(
      'minh-nguyen',
      versionOf(cardOf(globalFacts)),
      reading(globalFacts),
      async () => {
        throw new Error('no font');
      },
    );
    expect([broken.status, broken.headers.get('retry-after')]).toEqual([503, '60']);
  });
});
