import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import InsightText from './insight-text';
import { SegmentType } from '@/types/generated/graphql';
import type { InsightsQuery } from '@/types/generated/operations';

type Insight = Pick<InsightsQuery['insights'][number], 'segments' | 'entities'>;

const segment = (type: SegmentType, entityKey: string | null = 'k') => ({
  type,
  text: 'Octo',
  entityKey,
  display: null,
});

const render = (type: SegmentType, entities: Insight['entities'], entityKey?: string | null) =>
  renderToStaticMarkup(<InsightText insight={{ segments: [segment(type, entityKey)], entities }} />);

const hrefOf = (html: string) => html.match(/href="([^"]*)"/)?.[1];

describe('InsightText', () => {
  it('links a mention to the profile and a link to its address', () => {
    const entities = { mentions: { k: { github: 'octo' } }, links: { k: { url: 'https://example.com' } } };

    expect(hrefOf(render(SegmentType.Mention, entities))).toBe('/profile/octo');
    expect(hrefOf(render(SegmentType.Link, entities))).toBe('https://example.com');
    expect(render(SegmentType.Text, null)).toBe('Octo');
  });

  it('shows a mention or a link whose entity is missing as plain text', () => {
    const missing = [
      null,
      { mentions: {}, links: {} },
      { mentions: { k: null }, links: { k: null } },
      { mentions: null, links: null },
    ];
    for (const entities of missing) {
      expect(render(SegmentType.Mention, entities)).toBe('Octo');
      expect(render(SegmentType.Link, entities)).toBe('Octo');
    }
    const known = { mentions: { k: { github: 'octo' } }, links: { k: { url: 'https://example.com' } } };
    expect(render(SegmentType.Mention, known, null)).toBe('Octo');
    expect(render(SegmentType.Link, known, null)).toBe('Octo');
    expect(hrefOf(render(SegmentType.Mention, { mentions: { k: { github: 5 } }, links: {} }))).toBe('/profile/5');
  });
});
