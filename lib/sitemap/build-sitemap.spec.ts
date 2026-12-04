import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildSitemapEntries } from './build-sitemap';
import { mcpServerBase, mcpServerProject, mcpServerSdkPart } from '@/lib/build/__fixtures__/project';

const pathsOf = (entries: ReturnType<typeof buildSitemapEntries>) =>
  entries.map((entry) => [entry.url.replace('https://example.test', ''), entry.priority]);

describe('the Build sitemap', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_URI', 'https://example.test');
  });

  it("lists Home and Projects, then each project, its base's steps and its parts' steps", () => {
    const urls = pathsOf(
      buildSitemapEntries([
        { slug: mcpServerProject.slug, base: mcpServerProject.base, parts: [mcpServerSdkPart] },
        { slug: 'web-server', base: null, parts: [mcpServerSdkPart] },
      ]),
    );
    expect(urls.slice(0, 4)).toEqual([
      ['/build', 0.7],
      ['/build/projects', 0.7],
      ['/build/mcp-server', 0.7],
      [`/build/mcp-server/${mcpServerBase[0].slug}`, 0.6],
    ]);
    expect(urls).toHaveLength(2 + 1 + mcpServerBase.length + mcpServerSdkPart.steps.length + 1);
    expect(urls.at(-1)).toEqual(['/build/web-server', 0.7]);
    for (const step of mcpServerSdkPart.steps) expect(urls).toContainEqual([`/build/mcp-server/${step.slug}`, 0.6]);
    const all = urls.map(([url]) => String(url));
    expect(all.some((url) => /\/(mine|start|test)(\/|$)/.test(url))).toBe(false);
  });

  it('lists a step that is in the base and in a part once', () => {
    const urls = pathsOf(
      buildSitemapEntries([
        {
          slug: 'web-server',
          base: [{ slug: 'a-socket' }],
          parts: [{ steps: [{ slug: 'a-socket' }, { slug: 'json' }] }],
        },
      ]),
    );
    expect(urls.slice(2)).toEqual([
      ['/build/web-server', 0.7],
      ['/build/web-server/a-socket', 0.6],
      ['/build/web-server/json', 0.6],
    ]);
  });

  it('lists the two pages with no project, and leaves out a slug no project can have, or one twice', () => {
    expect(pathsOf(buildSitemapEntries([]))).toHaveLength(2);
    const urls = pathsOf(
      buildSitemapEntries([
        { slug: 'mine', base: [] },
        { slug: 'Bad Slug', base: [] },
        { slug: 'web-server', base: [{ slug: 'test' }, { slug: 'a-socket' }] },
        { slug: 'web-server', base: [] },
      ]),
    );
    expect(urls.slice(2)).toEqual([
      ['/build/web-server', 0.7],
      ['/build/web-server/a-socket', 0.6],
    ]);
  });
});
