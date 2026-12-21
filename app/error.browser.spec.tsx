// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ModalError from './@modal/error';
import RootError from './error';

vi.mock('@/components/layout/header/header', () => ({ Header: () => <header data-header /> }));
vi.mock('@/components/workspace/shell/try-again', async (load) => ({
  ...(await load<typeof import('@/components/workspace/shell/try-again')>()),
  reportPageError: vi.fn(),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe('the error pages in the browser', () => {
  it('try again by reading the page from the server again (retry), not only re-drawing it (reset)', () => {
    const reset = vi.fn();
    const retry = vi.fn();
    act(() => root.render(<RootError error={new Error('down')} reset={reset} retry={retry} />));
    act(() => container.querySelector('button')?.click());
    expect(retry).toHaveBeenCalledOnce();
    expect(reset).not.toHaveBeenCalled();
  });

  it('open the insight in full when its modal failed, and draw nothing in the slot', () => {
    const assign = vi.fn();
    vi.stubGlobal('location', { href: 'https://gitranks.com/insights/abc', pathname: '/insights/abc', assign });
    act(() => root.render(<ModalError error={new Error('down')} />));
    expect(assign).toHaveBeenCalledWith('https://gitranks.com/insights/abc');
    expect(container.innerHTML).toBe('');
  });
});
