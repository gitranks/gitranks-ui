// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ProfileMerged } from './profile-merged';
import { firstItem, movedItem } from '@/lib/contribute/__fixtures__/rank-moves';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;
let fetchMock: ReturnType<typeof vi.fn>;

const json = (body: unknown, ok = true) => ({ ok, json: async () => body }) as Response;
const draw = async (login = 'octocat') => {
  await act(async () => root.render(<ProfileMerged login={login} />));
  await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
};
const rows = () => [...container.querySelectorAll('li')].map((row) => row.textContent);

beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe('the profile\'s "Merged with GitRanks Contribute"', () => {
  it('lists a move up and a first place, each linking to its pull request page', async () => {
    fetchMock.mockResolvedValue(json({ moves: [movedItem, firstItem] }));
    await draw();
    expect(fetchMock.mock.calls).toEqual([['/api/profile/octocat/rank-moves']]);
    expect(container.querySelector('h3')?.textContent).toBe('Merged with GitRanks Contribute');
    expect(rows()).toEqual([
      'acme/reports #418 · merged 26 Dec · up 16,340 places',
      'driftwood-js/driftwood #1419 · merged 26 Oct · now at place 120,400',
    ]);
    expect([...container.querySelectorAll('li a')].map((link) => link.getAttribute('href'))).toEqual([
      '/contribute/pr/acme/reports/418',
      '/contribute/pr/driftwood-js/driftwood/1419',
    ]);
  });

  it('says "up 1 place" for one', async () => {
    fetchMock.mockResolvedValue(json({ moves: [{ ...movedItem, places: 1 }] }));
    await draw();
    expect(rows()).toEqual(['acme/reports #418 · merged 26 Dec · up 1 place']);
  });

  it.each([
    ['an empty list', () => Promise.resolve(json({ moves: [] }))],
    ['a list that was not read', () => Promise.resolve(json({ moves: null }))],
    ['a refused read', () => Promise.resolve(json({ moves: [movedItem] }, false))],
    ['a failed read', () => Promise.reject(new Error('offline'))],
    ['an answer that is not JSON', () => Promise.resolve({ ok: true, json: () => Promise.reject(new Error('<')) })],
  ])('draws nothing for %s', async (_name, read) => {
    fetchMock.mockImplementation(read);
    await draw();
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(container.innerHTML).toBe('');
  });

  it("is not in the page's own HTML, which is kept for hours", () => {
    expect(renderToStaticMarkup(<ProfileMerged login="octocat" />)).toBe('');
  });

  it('never shows the rows of the profile opened before', async () => {
    let answerFirst: (response: Response) => void = () => {};
    fetchMock.mockImplementationOnce(() => new Promise((resolve) => (answerFirst = resolve)));
    fetchMock.mockResolvedValueOnce(json({ moves: [firstItem] }));
    await draw('octocat');
    await draw('hubot');
    await act(async () => answerFirst(json({ moves: [movedItem] })));
    expect(rows()).toEqual(['driftwood-js/driftwood #1419 · merged 26 Oct · now at place 120,400']);
  });
});
