import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { InsightHeader } from './insight-header';

const ID = 'did:plc:abcdefghijklmnopqrstuvwx';

vi.mock('@/lib/seo/social-accounts', async (original) => {
  const real = await original<typeof import('@/lib/seo/social-accounts')>();
  return { ...real, blueskyPostUrl: (url: string) => real.blueskyPostUrl(url, ID) };
});

describe('InsightHeader', () => {
  it('links a Bluesky post by the account’s id and the other networks as stored', () => {
    const html = renderToStaticMarkup(
      <InsightHeader
        createdAt={new Date('2026-10-17T02:00:00.000Z')}
        socialPosts={{
          x: { url: 'https://x.com/gitranks/status/1' },
          bluesky: { url: 'https://bsky.app/profile/gitranks.bsky.social/post/3lxyz2abc' },
          mastodon: { url: 'https://mastodon.social/@github_pulse/2' },
          other: { url: 'https://example.com' },
        }}
      />,
    );

    expect([...html.matchAll(/href="([^"]+)"/g)].map(([, href]) => href)).toEqual([
      'https://x.com/gitranks/status/1',
      `https://bsky.app/profile/${ID}/post/3lxyz2abc`,
      'https://mastodon.social/@github_pulse/2',
    ]);
  });

  it('draws no link for a post that has no address', () => {
    const at = new Date('2026-10-17T02:00:00.000Z');
    expect(renderToStaticMarkup(<InsightHeader createdAt={at} socialPosts={null} />)).not.toContain('href');
    expect(renderToStaticMarkup(<InsightHeader createdAt={at} socialPosts={{ bluesky: {} }} />)).not.toContain('href');
  });
});
