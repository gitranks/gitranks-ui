import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { FINDINGS_DRAFT_HEADERS } from '@/lib/findings/draft-headers';
import nextConfig from '@/next.config';

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn() }));
vi.mock('next/navigation', () => ({ usePathname }));
const { NotOnDrafts } = await import('./not-on-drafts');

const drawnAt = (path: string) => {
  usePathname.mockReturnValue(path);
  return renderToStaticMarkup(<NotOnDrafts>counted</NotOnDrafts>);
};

describe("a draft's address", () => {
  it('reaches no analytics and no tracker, which every other page has', () => {
    expect(drawnAt(`/findings/draft/${'0a'.repeat(16)}`)).toBe('');
    for (const path of ['/', '/findings/rust-stars-2026-11-k3f7q2ma', '/profile/octocat']) {
      expect(drawnAt(path), path).toBe('counted');
    }
  });

  it('is sent with headers that keep it from caches, search engines, other pages and other hosts', async () => {
    const row = (await nextConfig.headers?.())?.find(({ source }) => source === '/findings/draft/:path*');
    expect(Object.fromEntries(row?.headers.map(({ key, value }) => [key, value]) ?? [])).toEqual(
      FINDINGS_DRAFT_HEADERS,
    );
    expect(FINDINGS_DRAFT_HEADERS).toMatchObject({
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
    });
    expect(FINDINGS_DRAFT_HEADERS['Content-Security-Policy']).not.toMatch(/https?:|\*/);
  });
});
