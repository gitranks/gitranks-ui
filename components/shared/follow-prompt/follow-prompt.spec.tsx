// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FollowPrompt } from './follow-prompt';
import { FOLLOW_PROMPT_CLOSED_SCRIPT } from '@/lib/shell/follow-prompt-closed';

vi.mock('server-only', () => ({}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let page: HTMLElement;

/** A page of the site; a second one is another page in the same browser. */
function openPage() {
  page = document.createElement('div');
  root = createRoot(page);
}
/** Opened by a link inside the site: the browser draws it, and the page's script does not run. */
const draw = (placement: 'repo_page' | 'ranking_page' | 'interview_guide') =>
  act(() => root.render(<FollowPrompt placement={placement} />));
const lineOf = () => page.querySelector('aside');
const markedClosed = () => document.documentElement.hasAttribute('data-follow-prompt-closed');

/** The page as a browser loads it: the server's HTML with its script run, then the page's own code. */
async function load() {
  page.innerHTML = renderToString(<FollowPrompt placement="repo_page" />);
  const drawn = lineOf()?.outerHTML;
  // biome-ignore lint/security/noGlobalEval: runs the page's own inline script the way the browser does.
  window.eval(FOLLOW_PROMPT_CLOSED_SCRIPT);
  const hidden = markedClosed();
  await act(async () => {
    root = hydrateRoot(page, <FollowPrompt placement="repo_page" />);
  });
  return { drawn, hidden };
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-follow-prompt-closed');
  vi.stubEnv('FOLLOW_PROMPTS', 'repo_page:AbCdEfGhIjKl,ranking_page');
  openPage();
});
afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('FollowPrompt', () => {
  it('is one line and a plain link to the channel', () => {
    draw('repo_page');
    const links = [...page.querySelectorAll('a')];
    expect(links.map((link) => [link.textContent, link.href, link.rel])).toEqual([
      ['Open in Telegram', 'https://t.me/+AbCdEfGhIjKl', 'noopener noreferrer'],
    ]);
    expect(page.querySelectorAll('p')).toHaveLength(1);
  });

  it('is in the HTML the server sends, and the page coming up changes nothing in it', async () => {
    const { drawn, hidden } = await load();
    expect(drawn).toContain('Open in Telegram');
    expect(hidden).toBe(false);
    expect(lineOf()?.outerHTML).toBe(drawn);
  });

  it('closed before, is hidden before the page is drawn, and then gone', async () => {
    window.localStorage.setItem('follow-prompt-closed', '1');
    const { drawn, hidden } = await load();
    expect(hidden).toBe(true);
    expect(drawn).toContain('[html[data-follow-prompt-closed]_&amp;]:hidden');
    expect(lineOf()).toBeNull();
  });

  it('draws nothing, its script included, for a placement that is off, or with nothing set', () => {
    expect(renderToStaticMarkup(<FollowPrompt placement="interview_guide" />)).toBe('');
    vi.stubEnv('FOLLOW_PROMPTS', undefined);
    expect(renderToStaticMarkup(<FollowPrompt placement="repo_page" />)).toBe('');
  });

  it('closed once, is gone from every page for good, and sets no cookie', () => {
    draw('repo_page');
    act(() => page.querySelector('button')?.click());
    expect(lineOf()).toBeNull();

    act(() => root.unmount());
    openPage();
    draw('ranking_page');
    expect(lineOf()).toBeNull();
    expect(document.cookie).toBe('');
    expect(window.localStorage).toHaveLength(1);
  });

  it('is not shown in a browser that keeps no storage, where it could not be closed', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    expect((await load()).hidden).toBe(true);
    expect(lineOf()).toBeNull();
  });
});
