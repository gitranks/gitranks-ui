import { expect, it } from 'vitest';

import { buildSection } from './proxy-rules';
import { answersOf, copyAt, PAGE, SESSION } from '@/__fixtures__/proxy-answers';

const answer = answersOf(buildSection);

it.each([
  '/build',
  '/build/',
  '/build/projects',
  '/build/mine',
  '/build/about',
  '/build/start?project=mcp-server',
  '/build/mcp-server',
  '/build/mcp-server/list-the-tools',
  '/build/mcp-server/test',
  '/build/mcp-server/test/gold?language=python',
])('lets everyone through to %s, indexed as any page', async (path) => {
  for (const cookie of [undefined, SESSION]) expect(await answer(path, { cookie })).toEqual(PAGE);
});

it("answers a project's Markdown copy from its route handler, and only a project's", async () => {
  expect(await answer('/build/kv-store.md')).toEqual(copyAt('/build/kv-store/copy.md'));
  for (const path of ['/build/Bad.md', '/build/kv-store/x.md']) expect(await answer(path), path).toEqual(PAGE);
});
