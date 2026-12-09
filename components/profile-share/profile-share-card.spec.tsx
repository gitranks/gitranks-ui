import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { ProfileShareCard } from './profile-share-card';
import { longFacts, ranksOf } from '@/lib/profile-share/__fixtures__/share-card';
import { type ShareCard, shareCardOf } from '@/lib/profile-share/share-card';

vi.mock('server-only', () => ({}));

const markupOf = (card: ShareCard) => renderToStaticMarkup(<ProfileShareCard card={card} avatar={null} />);

describe("a profile's share picture", () => {
  it('draws the second line with its list’s size when it fits', () => {
    const card = shareCardOf(longFacts) as ShareCard;
    expect(card.second?.size).toBe('of 860,000 developers');
    expect(markupOf(card)).toContain('860,000');
  });

  it('draws a second line too long for one line without its list’s size', () => {
    const card = shareCardOf({
      ...longFacts,
      login: 'kinshasa-dev',
      country: 'Democratic Republic of the Congo',
      rankGlobal: ranksOf({ s: 504_343, c: 900_000, f: 1_900_000 }),
      rankCountry: ranksOf({ s: 2_000, c: 3, f: 1 }),
    }) as ShareCard;
    expect(card.second).toMatchObject({ variant: 'tier', size: 'of 2,950 developers' });
    const markup = markupOf(card);
    expect(markup).toContain('Congo');
    expect(markup).not.toContain('2,950');
  });
});
