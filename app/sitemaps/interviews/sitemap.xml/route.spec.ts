import { beforeEach, describe, expect, it, vi } from 'vitest';

import { interviewsHome } from '@/lib/interviews/__fixtures__/companies';

const { loadInterviewsHome, loadInterviewsChanged, parts } = vi.hoisted(() => ({
  loadInterviewsHome: vi.fn(),
  loadInterviewsChanged: vi.fn(),
  parts: { INTERVIEWS_OPEN_TO_EVERYONE: false },
}));
vi.mock('server-only', () => ({}));
vi.mock('next/server', async (actual) => ({ ...(await actual<object>()), connection: vi.fn(async () => {}) }));
vi.mock('@/lib/interviews/home.data', () => ({ loadInterviewsHome, loadInterviewsChanged }));
vi.mock('@/lib/interviews/interviews-parts', async (actual) => ({
  ...(await actual<object>()),
  get INTERVIEWS_OPEN_TO_EVERYONE() {
    return parts.INTERVIEWS_OPEN_TO_EVERYONE;
  },
}));

const { GET } = await import('./route');

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_URI', 'https://example.test');
  loadInterviewsHome.mockReset().mockResolvedValue(interviewsHome);
  loadInterviewsChanged.mockReset().mockResolvedValue({
    '/interviews/northwind': '2026-12-20T08:00:00.000Z',
    '/interviews/northwind/senior-software-engineer': '2026-12-21T09:30:00.000Z',
  });
});

describe('/sitemaps/interviews/sitemap.xml', () => {
  it('does not exist while Interviews is not open to everyone, as before, and reads nothing', async () => {
    parts.INTERVIEWS_OPEN_TO_EVERYONE = false;
    const response = await GET();
    expect(response.status).toBe(404);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(loadInterviewsHome).not.toHaveBeenCalled();
    expect(loadInterviewsChanged).not.toHaveBeenCalled();
  });

  it("lists Interviews' public pages once open, as a sitemap file", async () => {
    parts.INTERVIEWS_OPEN_TO_EVERYONE = true;
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('application/xml; charset=utf-8');
    const xml = await response.text();
    expect(xml).toMatch(
      /^<\?xml version="1.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">\n/,
    );
    expect(xml).toContain(
      '<url>\n<loc>https://example.test/interviews</loc>\n<lastmod>2026-12-21T09:30:00.000Z</lastmod>\n<priority>0.7</priority>\n</url>',
    );
    expect(xml).toContain(
      '<loc>https://example.test/interviews/northwind</loc>\n<lastmod>2026-12-20T08:00:00.000Z</lastmod>',
    );
    // No day is made up for a page the API gave none for, and nothing is said of how often a page changes.
    expect(xml).toContain(
      '<loc>https://example.test/interviews/tallgrass/site-reliability-engineer</loc>\n<priority>0.6</priority>',
    );
    expect(xml).not.toContain('changefreq');
    expect(xml.endsWith('</urlset>\n')).toBe(true);
  });
});
