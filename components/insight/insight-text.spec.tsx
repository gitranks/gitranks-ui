import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import InsightText from './insight-text';
import { type InsightsQuery, SegmentType } from '@/types/generated/graphql';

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

  // Bugs kept as they are, read as the JSON always was (fixed later in their own change).
  it('links a mention with no entity to /profile/undefined, as it does today', () => {
    expect(hrefOf(render(SegmentType.Mention, null))).toBe('/profile/undefined');
    expect(hrefOf(render(SegmentType.Mention, { mentions: {}, links: {} }))).toBe('/profile/undefined');
    expect(hrefOf(render(SegmentType.Mention, { mentions: { k: null }, links: {} }))).toBe('/profile/undefined');
    expect(hrefOf(render(SegmentType.Mention, { mentions: { k: { github: 'octo' } }, links: {} }, null))).toBe(
      '/profile/undefined',
    );
    expect(hrefOf(render(SegmentType.Mention, { mentions: { k: { github: 5 } }, links: {} }))).toBe('/profile/5');
  });

  it('hands a link with no entity to Link with no href, which fails to render, as it does today', () => {
    expect(() => render(SegmentType.Link, null)).toThrow(/href/);
    expect(() => render(SegmentType.Link, { mentions: {}, links: {} })).toThrow(/href/);
  });

  it('fails to render a mention or a link whose map is null, as it does today', () => {
    expect(() => render(SegmentType.Mention, { mentions: null, links: null })).toThrow(TypeError);
    expect(() => render(SegmentType.Link, { mentions: null, links: null })).toThrow(TypeError);
  });
});
