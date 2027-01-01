import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { RankFacts } from './rank-facts';

const text = (position: number, rankedCount: number | null) =>
  renderToStaticMarkup(
    <RankFacts entry={{ position, previous: null, value: 5, rankedCount, tier: null }} ranking="s" />,
  ).replace(/<!-- -->|<[^>]+>/g, '');

describe('RankFacts', () => {
  it('gives the ranked count with the place', () => {
    expect(text(1_200_000, 1_200_000)).toContain('#1,200,000of 1,200,000');
  });

  it('leaves out a count that is older than the place, or missing', () => {
    expect(text(1_200_001, 1_200_000)).toBe('#1,200,0015 stars');
    expect(text(12, null)).not.toContain('of');
  });
});
