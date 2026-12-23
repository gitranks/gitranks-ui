import { beforeEach, describe, expect, it, vi } from 'vitest';

import { interviewsSection } from './proxy-rules';
import { answersOf, copyAt, NOT_FOUND, PAGE, SESSION } from '@/__fixtures__/proxy-answers';

const { gate } = vi.hoisted(() => ({
  gate: vi.fn(async (_req: unknown, _now: number): Promise<'everyone' | 'person' | 'closed'> => 'closed'),
}));
vi.mock('./interviews-gate', () => ({ interviewsGateOf: gate }));

const answer = answersOf(interviewsSection);

describe("Interviews' addresses", () => {
  beforeEach(() => {
    gate.mockReset();
    gate.mockResolvedValue('closed');
  });

  it.each([
    '/interviews',
    '/interviews/',
    '/interviews.md',
    '/interviews/about',
    '/interviews/mine',
    '/interviews/northwind',
    '/interviews/northwind/senior-software-engineer',
    '/interviews/northwind/senior-software-engineer/next?after=algorithms%2Fgraphs',
    '/interviews/northwind/logo-64.png',
    '/interviews/northwind/logo-128.png',
    '/interviews/card.png',
    '/interviews/northwind/card.png',
    '/interviews/northwind/senior-software-engineer/card.png',
    '/interviews/northwind.md',
    '/interviews/northwind/senior-software-engineer.md',
    '/interviews/copy.md',
    '/interviews/northwind/copy.md',
    '/interviews/northwind/senior-software-engineer/copy.md',
  ])('answer %s with the 404 to anyone Interviews is not open to', async (path) => {
    for (const cookie of [undefined, SESSION]) expect(await answer(path, { cookie })).toEqual(NOT_FOUND);
    expect(gate).toHaveBeenCalledTimes(2);
  });

  it("close a page's other requests too", async () => {
    expect(await answer('/interviews/mine', { method: 'POST', cookie: SESSION })).toEqual(NOT_FOUND);
  });

  it('are the only ones asked about, its personal routes and Learn left out', async () => {
    for (const path of [
      '/profile/torvalds',
      '/learn',
      '/learn/lessons/what-a-graph-is?plan=northwind/senior-software-engineer',
      '/interviewsx',
      '/interview',
      '/api/me/interviews/bar',
      '/build',
    ]) {
      expect(await answer(path, { cookie: SESSION }), path).toEqual(PAGE);
    }
    expect(gate).not.toHaveBeenCalled();
  });

  it('let a person Interviews is open to through, not to be indexed', async () => {
    gate.mockResolvedValue('person');
    expect(await answer('/interviews/northwind', { cookie: SESSION })).toEqual({
      kind: 'page',
      headers: { 'X-Robots-Tag': 'noindex, nofollow' },
    });
  });

  it('let everyone through once Interviews is open to everyone, indexed as any page, a logo too', async () => {
    gate.mockResolvedValue('everyone');
    for (const cookie of [undefined, SESSION]) expect(await answer('/interviews', { cookie })).toEqual(PAGE);
    expect(await answer('/interviews/northwind/logo-64.png')).toEqual(PAGE);
  });

  it.each([
    ['/interviews.md', '/interviews/copy.md'],
    ['/interviews.json', '/interviews/index.json'],
    ['/interviews/about.md', '/interviews/about/copy.md'],
    ['/interviews/northwind.md', '/interviews/northwind/copy.md'],
    ['/interviews/northwind/senior-software-engineer.md', '/interviews/northwind/senior-software-engineer/copy.md'],
  ])('answer the copy for agents %s from %s once the gate lets it through', async (path, route) => {
    for (const open of ['person', 'everyone'] as const) {
      gate.mockResolvedValue(open);
      expect(await answer(path, { cookie: SESSION })).toEqual(copyAt(route));
    }
  });

  it('have no Markdown copy for a slug no company or plan can have', async () => {
    gate.mockResolvedValue('everyone');
    for (const path of ['/interviews/mine.md', '/interviews/Northwind.md', '/interviews/northwind/next.md']) {
      expect(await answer(path), path).toEqual(PAGE);
    }
  });
});
