// @vitest-environment jsdom
import { Activity, act } from 'react';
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
const settle = () => act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
const pending = () => new Promise<Response>(() => {});
const draw = async (login = 'octocat') => {
  await act(async () => root.render(<ProfileMerged login={login} />));
  await settle();
};
/** The profile as the router keeps it: hidden while another page is open, its effects run again when it comes back. */
const show = async (mode: 'visible' | 'hidden') => {
  await act(async () =>
    root.render(
      <Activity mode={mode}>
        <ProfileMerged login="octocat" />
      </Activity>,
    ),
  );
  await settle();
};
const rows = () => [...container.querySelectorAll('li')].map((row) => row.textContent);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-27T00:00:00Z') });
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
  vi.useRealTimers();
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

  it('draws no rows of the last profile while the next one is read, or when that read fails', async () => {
    fetchMock.mockResolvedValueOnce(json({ moves: [movedItem] }));
    await draw('octocat');
    expect(rows()).toHaveLength(1);
    let failNext: (error: Error) => void = () => {};
    fetchMock.mockImplementationOnce(() => new Promise((_, reject) => (failNext = reject)));
    await draw('hubot');
    expect(fetchMock.mock.lastCall).toEqual(['/api/profile/hubot/rank-moves']);
    expect(container.innerHTML).toBe('');
    failNext(new Error('offline'));
    await settle();
    expect(container.innerHTML).toBe('');
  });

  describe('back on a profile the router kept', () => {
    const back = async (read: () => Promise<Response>) => {
      fetchMock.mockResolvedValueOnce(json({ moves: [movedItem] }));
      await show('visible');
      expect(rows()).toHaveLength(1);
      await show('hidden');
      fetchMock.mockImplementationOnce(read);
      await show('visible');
      expect(fetchMock).toHaveBeenCalledTimes(2);
    };

    it.each([
      ['is on its way', pending],
      ['fails', () => Promise.reject(new Error('offline'))],
      ['is refused', () => Promise.resolve(json({ moves: [] }, false))],
      ['says the list was not read', () => Promise.resolve(json({ moves: null }))],
    ])('keeps the rows while or when the new read %s', async (_name, read) => {
      await back(read);
      expect(rows()).toEqual(['acme/reports #418 · merged 26 Dec · up 16,340 places']);
    });

    it('takes the new answer, an empty one too', async () => {
      await back(() => Promise.resolve(json({ moves: [firstItem] })));
      expect(rows()).toEqual(['driftwood-js/driftwood #1419 · merged 26 Oct · now at place 120,400']);
      await show('hidden');
      fetchMock.mockResolvedValueOnce(json({ moves: [] }));
      await show('visible');
      expect(container.innerHTML).toBe('');
    });
  });

  it('never shows a late answer for the profile opened before', async () => {
    let answerFirst: (response: Response) => void = () => {};
    fetchMock.mockImplementationOnce(() => new Promise((resolve) => (answerFirst = resolve)));
    fetchMock.mockResolvedValueOnce(json({ moves: [firstItem] }));
    await draw('octocat');
    await draw('hubot');
    await act(async () => answerFirst(json({ moves: [movedItem] })));
    expect(rows()).toEqual(['driftwood-js/driftwood #1419 · merged 26 Oct · now at place 120,400']);
  });
});
