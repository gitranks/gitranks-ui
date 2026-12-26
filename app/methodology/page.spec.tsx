import { renderToReadableStream } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/components/layout/header/header', () => ({ Header: () => null }));
vi.mock('@/graphql/helpers/fetch-country-summaries', () => ({ fetchCountrySummaries: async () => [] }));
vi.mock('@/graphql/helpers/fetch-ranked-counts', () => ({ fetchRankedCounts: async () => null }));

const { default: MethodologyPage } = await import('./page');

describe('how rankings work', () => {
  it('says who gets a provisional rank, where it stands and until when', async () => {
    const html = await new Response(await renderToReadableStream(<MethodologyPage />)).text();
    const text = html.replace(/<!-- -->|<[^>]+>/g, '').replace(/\s+/g, ' ');

    expect(text).toContain(
      'A profile whose score changed since the last ranking run gets a provisional worldwide and country rank until ' +
        'the next run: a place beside the nearest profile with a lower score.',
    );
  });
});
