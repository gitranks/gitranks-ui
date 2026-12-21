// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FetchUserButtonForProfilePage } from './fetch-user-button';
import { REFRESH_TOASTS } from '@/components/refresh-dialogs/refresh-messages';
import { TOKEN_PROVIDER } from '@/lib/auth/auth-providers';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const { signIn, toastError } = vi.hoisted(() => ({
  signIn: vi.fn(),
  toastError: vi.fn<(message: string, options?: { action?: { label: string; onClick: () => void } }) => void>(),
}));

const TOKEN_USER = { data: { user: { githubLogin: 'mona-dev', authMode: 'token' } }, status: 'authenticated' };

vi.mock('next-auth/react', () => ({ useSession: () => TOKEN_USER, signIn }));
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
