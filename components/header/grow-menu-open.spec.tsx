// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));
vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    prefetch: _prefetch,
    ...rest
  }: {
    href: string;
    children: ReactNode;
    prefetch?: unknown;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
const hint = vi.hoisted(() => ({ present: false }));
vi.mock('@/lib/auth/session-hint', () => ({ hasSessionHint: () => hint.present }));
// Interviews open to everyone.
vi.mock('@/lib/interviews/interviews-parts', () => ({ INTERVIEWS_OPEN_TO_EVERYONE: true }));

const { MainMenu } = await import('./components/main-menu');
const { resetBuildViewer } = await import('@/components/build/build-viewer');
const { resetInterviewsViewer } = await import('@/components/interviews/interviews-viewer');

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("the header's Grow menu once Interviews is open to everyone", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    resetBuildViewer();
    resetInterviewsViewer();
    hint.present = false;
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  const names = () =>
    [...(container.querySelector('[data-grow-panel]')?.querySelectorAll('a') ?? [])].map(
      (a) => a.firstElementChild?.textContent,
    );

  it('is served with Interviews last, for everyone, a visitor included', () => {
    const html = renderToStaticMarkup(<MainMenu />);
    expect(html).toContain('href="/interviews"');
  });

  it('lists Interviews for a visitor without asking whether it is open to them', async () => {
    const fetch = vi.fn(async (_url: string) => new Response('not here', { status: 404 }));
    vi.stubGlobal('fetch', fetch);
    await act(async () => root.render(<MainMenu />));
    expect(names()).toEqual(['Learn', 'BuildNew', 'Contribute', 'Interviews']);
    expect(fetch.mock.calls.some(([url]) => String(url).includes('/api/me/interviews/open'))).toBe(false);
  });
});
