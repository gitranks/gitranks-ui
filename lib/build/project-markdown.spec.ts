import { describe, expect, it } from 'vitest';

import { jsonParserProject, mcpServerFiveParts } from './__fixtures__/project-page';
import { buildProjectMarkdownPath, buildProjectMarkdownRouteOf } from './paths';
import { buildProjectMarkdownOf } from './project-markdown';
import { buildProjectMarkdownResponse } from './project-markdown-response';
import { buildProjectMetadata } from './project-seo';
import { absoluteUrl } from '@/lib/seo/site';

const COURSES = [
  {
    slug: 'mcp',
    name: 'Building MCP servers and clients',
    line: 'Giving AI apps tools and data over MCP',
    lessons: 70,
  },
  { slug: 'llm-apis', name: 'Working with [LLM] APIs', line: null, lessons: null },
];

describe("a project's Markdown copy", () => {
  it('is the page as everyone sees it, in its order', () => {
    const text = buildProjectMarkdownOf(mcpServerFiveParts, COURSES);
    const headings = text.split('\n').filter((line) => line.startsWith('#'));
    expect(headings[0]).toBe(`# ${mcpServerFiveParts.name}`);
    expect(headings.slice(1, 6)).toEqual([
      '## Build it with your own agent',
      '## What you will have',
      '## The steps',
      '### The base',
      '### Optional parts',
    ]);
    expect(headings.slice(-2)).toEqual(['## Before you start', '## What you need']);
    expect(text).toContain('> Teach me how to build an MCP server with GitRanks');
    expect(text).toContain('Finishing it, and the test, makes the project Built.');
    // Each step is linked to its page, numbered as the page numbers it.
    const first = mcpServerFiveParts.base[0];
    expect(text).toContain(
      `${first.number}. [${first.title}](${absoluteUrl(`/build/${mcpServerFiveParts.slug}/${first.slug}`)})`,
    );
    for (const part of mcpServerFiveParts.partsFull) expect(text).toContain(`#### ${part.name}`);
    expect(text).toContain(
      `- [Building MCP servers and clients](${absoluteUrl('/learn/courses/mcp')}): Giving AI apps tools and data over MCP · 70 lessons`,
    );
    // A bracket in a name cannot end its link early.
    expect(text).toContain(`- [Working with LLM APIs](${absoluteUrl('/learn/courses/llm-apis')})\n`);
    expect(text).toContain(`The page: ${absoluteUrl(`/build/${mcpServerFiveParts.slug}`)}`);
    expect(text.endsWith('\n')).toBe(true);
  });

  it('leaves out the sections a small project does not have', () => {
    const text = buildProjectMarkdownOf(jsonParserProject, []);
    expect(text).not.toContain('Optional parts');
    expect(text).not.toContain('Before you start');
    expect(text).toContain('## What you need');
  });

  it("is at the page's address with .md, for a project's slug only", () => {
    expect(buildProjectMarkdownPath('mcp-server')).toBe('/build/mcp-server.md');
    expect(buildProjectMarkdownRouteOf('/build/mcp-server.md')).toBe('/build/mcp-server/copy.md');
    for (const path of [
      '/build.md',
      '/build/projects.md',
      '/build/Bad_Slug.md',
      '/build/a/b.md',
      '/build/mcp-server',
    ]) {
      expect(buildProjectMarkdownRouteOf(path), path).toBeNull();
    }
  });

  it('answers Markdown with the page as its canonical, and 404 where the page has no project', async () => {
    const live = await buildProjectMarkdownResponse(
      async () => mcpServerFiveParts,
      async () => [],
    );
    expect(live.status).toBe(200);
    expect(live.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');
    expect(live.headers.get('X-Robots-Tag')).toBe('noindex');
    expect(live.headers.get('Link')).toBe(`</build/${mcpServerFiveParts.slug}>; rel="canonical"`);
    const missing = await buildProjectMarkdownResponse(
      async () => null,
      async () => [],
    );
    expect(missing.status).toBe(404);
    const failed = await buildProjectMarkdownResponse(
      async () => {
        throw new Error('down');
      },
      async () => [],
    );
    expect(failed.status).toBe(404);
  });

  it("keeps a course's name when Learn's list cannot be read", async () => {
    const project = { ...mcpServerFiveParts, courses: [{ slug: 'mcp', name: 'Building MCP servers and clients' }] };
    const text = await (
      await buildProjectMarkdownResponse(
        async () => project,
        async () => {
          throw new Error('down');
        },
      )
    ).text();
    expect(text).toContain(`- [Building MCP servers and clients](${absoluteUrl('/learn/courses/mcp')})\n`);
  });

  it("is named on the project's page as its Markdown alternate, not on a person's shared link", () => {
    expect(buildProjectMetadata(mcpServerFiveParts).alternates?.types).toEqual({
      'text/markdown': `/build/${mcpServerFiveParts.slug}.md`,
    });
    const row = {
      project: mcpServerFiveParts.slug,
      thing: mcpServerFiveParts.thing,
      languages: ['typescript'],
      steps: 16,
      builtAt: '2026-11-26T10:00:00.000Z',
      gold: false,
    };
    expect(buildProjectMetadata(mcpServerFiveParts, { login: 'octocat', row }).alternates?.types).toBeUndefined();
  });
});
