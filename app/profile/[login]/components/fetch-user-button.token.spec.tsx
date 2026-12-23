// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FetchUserButtonForNotFoundPage, FetchUserButtonForProfilePage } from './fetch-user-button';
import { REFRESH_TOASTS } from '@/components/shared/refresh/refresh-messages';
import { TOKEN_PROVIDER } from '@/lib/auth/auth-providers';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const { signIn, signOut, toastError } = vi.hoisted(() => ({
  signOut: vi.fn(),
  signIn: vi.fn(),
  toastError: vi.fn<(message: string, options?: { action?: { label: string; onClick: () => void } }) => void>(),
}));

const TOKEN_USER = { data: { user: { githubLogin: 'mona-dev', authMode: 'token' } }, status: 'authenticated' };

vi.mock('next-auth/react', () => ({ useSession: () => TOKEN_USER, signIn, signOut }));
vi.mock('next/navigation', () => ({ useParams: () => ({ login: 'octo-dev' }), useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@next/third-parties/google', () => ({ sendGAEvent: vi.fn() }));
vi.mock('sonner', () => ({ toast: { error: toastError, success: vi.fn(), info: vi.fn() } }));

describe('Refresh on the visitor token', () => {
  let container: HTMLDivElement;
  let root: Root;
  const fetchMock = vi.fn<typeof fetch>();

  const pressRefresh = async () => {
    const button = [...document.querySelectorAll('button')].find(
      (element) => element.textContent?.trim() === 'Refresh',
    );
    expect(button).toBeDefined();
    await act(async () => button?.click());
  };

  beforeEach(() => {
    signIn.mockReset();
    signOut.mockReset();
    toastError.mockReset();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    act(() => root.render(<FetchUserButtonForProfilePage profileLogin="octo-dev" />));
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  it('asks for a new sign-in when the sign-in expired, and the toast signs in with the token', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ signInAgain: true }, { status: 401 }));

    await pressRefresh();

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith('/api/profile/octo-dev', { method: 'POST' });
    expect(toastError).toHaveBeenCalledOnce();
    const [message, options] = toastError.mock.calls[0];
    expect(message).toBe(REFRESH_TOASTS.signInAgain);
    expect(options?.action?.label).toBe('Sign in');

    options?.action?.onClick();
    expect(signIn).toHaveBeenCalledExactlyOnceWith(TOKEN_PROVIDER);
  });

  it('opens the window once the token sign-in ended; “Maybe later” only closes it, and Refresh is there again', async () => {
    fetchMock.mockImplementation(async () => Response.json({ signInExpired: true }, { status: 409 }));
    const dialog = () => document.querySelector('[role="dialog"]');
    const button = (name: string) =>
      [...(dialog()?.querySelectorAll('button') ?? [])].find((each) => each.textContent === name);

    await pressRefresh();

    expect(dialog()?.querySelector('h2')?.textContent).toBe('Sign in again');
    expect(dialog()?.textContent).toContain('Your GitHub sign-in expired. Sign in again, then press “Refresh” again.');
    expect(toastError).not.toHaveBeenCalled();

    await act(async () => button('Maybe later')?.click());
    expect(dialog()).toBeNull();
    expect(signIn).not.toHaveBeenCalled();
    expect(signOut).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledOnce();

    await pressRefresh();
    await act(async () => button('Sign in again')?.click());
    expect(signIn).toHaveBeenCalledExactlyOnceWith(TOKEN_PROVIDER);
  });

  it('names its own button in the window where GitRanks has no such profile yet', async () => {
    act(() => root.render(<FetchUserButtonForNotFoundPage profileLogin="octo-dev" />));
    fetchMock.mockResolvedValueOnce(Response.json({ signInExpired: true }, { status: 409 }));
    const button = [...document.querySelectorAll('button')].find(
      (element) => element.textContent?.trim() === 'Fetch profile from GitHub',
    );
    await act(async () => button?.click());

    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog?.querySelector('h2')?.textContent).toBe('Sign in again');
    expect(dialog?.textContent).toContain(
      'Your GitHub sign-in expired. Sign in again, then press “Fetch profile from GitHub” again.',
    );
    expect(dialog?.textContent).not.toContain('“Refresh”');
  });

  it.each([
    ['a failure', () => Response.json({}, { status: 500 })],
    ['a 401 passed through from upstream', () => Response.json({ message: 'Failed to fetch user' }, { status: 401 })],
    ['a 401 without a body', () => new Response(null, { status: 401 })],
  ])('keeps the plain failure for %s', async (_, answer) => {
    fetchMock.mockResolvedValueOnce(answer());

    await pressRefresh();

    expect(toastError).toHaveBeenCalledExactlyOnceWith('Failed to fetch user profile');
  });
});
