// @vitest-environment jsdom
import { Activity, act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PrivacyPanel } from './privacy-panel';
import { IDENTITY_PROVIDER } from '@/lib/auth/auth-providers';
import { PRIVACY_COPY as COPY } from '@/lib/profile/privacy-copy';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const { signIn, signOut, update, toastError, session } = vi.hoisted(() => ({
  signIn: vi.fn(),
  signOut: vi.fn(),
  update: vi.fn(),
  toastError: vi.fn(),
  session: { current: { data: null, status: 'loading' } as { data: unknown; status: string } },
}));

// `update` is a new function at each render, as the provider's is after each read of the session.
vi.mock('next-auth/react', () => ({
  useSession: () => ({ ...session.current, update: () => update() }),
  signIn,
  signOut,
}));
vi.mock('sonner', () => ({ toast: { error: toastError } }));

const signedInAs = (githubLogin: string) => ({ data: { user: { githubLogin } }, status: 'authenticated' });
const json =
  (body: unknown, status = 200) =>
  async () =>
    Response.json(body, { status });

describe('the Privacy tab', () => {
  let container: HTMLDivElement;
  let root: Root;
  const fetchMock = vi.fn<typeof fetch>();

  const text = () => container.textContent ?? '';
  const button = (name: string) =>
    [...container.querySelectorAll('button')].find(({ textContent }) => textContent?.trim() === name);
  const mount = () => act(async () => root.render(<PrivacyPanel login="mona-dev" />));

  beforeEach(() => {
    for (const fn of [signIn, signOut, update, toastError]) fn.mockReset();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    session.current = signedInAs('Mona-Dev');
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  it('turns the removal on once the server says the data is here', async () => {
    fetchMock.mockImplementationOnce(json({ removed: false }));
    await mount();

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith('/api/me/data-removal');
    expect(button(COPY.button)?.disabled).toBe(false);
    expect(text()).not.toContain(COPY.statusFailed);
  });

  it('keeps the removal off, saying nothing, while the status is read', async () => {
    fetchMock.mockReturnValueOnce(new Promise(() => {}));
    await mount();

    expect(button(COPY.button)?.disabled).toBe(true);
    expect(text()).not.toContain(COPY.statusFailed);
    expect(button(COPY.tryAgain)).toBeUndefined();
  });

  it('says the data was removed', async () => {
    fetchMock.mockImplementationOnce(json({ removed: true }));
    await mount();

    expect(text()).toContain(COPY.removedTitle);
    expect(button(COPY.button)).toBeUndefined();
    expect(button(COPY.removeSignIn)).toBeDefined();
  });

  it.each([
    ['a 429', json({}, 429)],
    ['a 500', json({ message: 'Failed to load the removal status' }, 500)],
    ['no connection', () => Promise.reject(new TypeError('offline'))],
    ['an answer that says neither', json({})],
    ['an answer that is not JSON', async () => new Response('<html>')],
  ])('after %s: says the status did not load, and keeps the removal off', async (_, answer) => {
    fetchMock.mockImplementationOnce(answer);
    await mount();

    expect(text()).toContain(COPY.statusFailed);
    expect(button(COPY.tryAgain)?.disabled).toBe(false);
    expect(button(COPY.button)?.disabled).toBe(true);
    expect(text()).toContain(COPY.title);
  });

  it('tries again in place: the line stays while it asks, and goes with a proper answer', async () => {
    fetchMock.mockImplementationOnce(json({}, 500));
    await mount();

    let answer: (response: Response) => void = () => {};
    fetchMock.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    const again = button(COPY.tryAgain);
    await act(async () => again?.click());
    expect(again?.textContent).toBe(COPY.checking);
    expect(again?.disabled).toBe(false);
    expect(again?.getAttribute('aria-disabled')).toBe('true');
    await act(async () => again?.click());
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(text()).toContain(COPY.statusFailed);
    expect(button(COPY.button)?.disabled).toBe(true);

    await act(async () => answer(Response.json({ removed: false })));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(text()).not.toContain(COPY.statusFailed);
    expect(button(COPY.button)?.disabled).toBe(false);
  });

  it('can try again after a second failure', async () => {
    fetchMock.mockImplementation(json({}, 500));
    await mount();
    await act(async () => button(COPY.tryAgain)?.click());

    expect(text()).toContain(COPY.statusFailed);
    expect(button(COPY.tryAgain)?.disabled).toBe(false);
    expect(button(COPY.button)?.disabled).toBe(true);
  });

  it('a 401 offers the sign-in, as to a signed-out visitor', async () => {
    fetchMock.mockImplementationOnce(json({ message: 'Not authenticated' }, 401));
    await mount();

    expect(text()).toContain(COPY.signedOut);
    expect(text()).not.toContain(COPY.statusFailed);
    expect(button(COPY.button)).toBeUndefined();
    await act(async () => button('Sign in with GitHub')?.click());
    expect(signIn).toHaveBeenCalledExactlyOnceWith(IDENTITY_PROVIDER);
  });

  it('after a 401 reads the session again: one that ended shows signed out, and a later sign-in reads anew', async () => {
    fetchMock.mockImplementationOnce(json({}, 401));
    update.mockImplementationOnce(async () => {
      session.current = { data: null, status: 'unauthenticated' };
      return null;
    });
    await mount();
    await mount();
    expect(update).toHaveBeenCalledOnce();
    expect(text()).toContain(COPY.signedOut);

    session.current = signedInAs('Mona-Dev');
    fetchMock.mockImplementationOnce(json({ removed: false }));
    await mount();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(text()).not.toContain(COPY.signedOut);
    expect(button(COPY.button)?.disabled).toBe(false);
  });

  it('a 401 while the session is still there asks once more, and never in a loop', async () => {
    fetchMock.mockImplementation(json({}, 401));
    update.mockImplementation(async () => {
      session.current = signedInAs('Mona-Dev');
      return session.current.data;
    });
    await mount();
    for (let shown = 0; shown < 3; shown++) await mount();
    expect(update).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(text()).toContain(COPY.signedOut);
  });

  it('forgets the answer when the owner changes, and drops one that comes late', async () => {
    fetchMock.mockImplementationOnce(json({ removed: false }));
    await mount();
    expect(button(COPY.button)?.disabled).toBe(false);

    session.current = signedInAs('someone-else');
    await mount();
    let first: (response: Response) => void = () => {};
    let second: (response: Response) => void = () => {};
    fetchMock.mockReturnValueOnce(new Promise((resolve) => (first = resolve)));
    session.current = signedInAs('Mona-Dev');
    await mount();
    expect(button(COPY.button)?.disabled).toBe(true);

    session.current = signedInAs('someone-else');
    await mount();
    fetchMock.mockReturnValueOnce(new Promise((resolve) => (second = resolve)));
    session.current = signedInAs('Mona-Dev');
    await mount();
    await act(async () => first(Response.json({ removed: false })));
    expect(button(COPY.button)?.disabled).toBe(true);
    await act(async () => second(Response.json({ removed: true })));
    expect(text()).toContain(COPY.removedTitle);
  });

  it('forgets the answer when the page is shown again, its open dialog with it', async () => {
    const show = (mode: 'visible' | 'hidden') =>
      act(async () =>
        root.render(
          <Activity mode={mode}>
            <PrivacyPanel login="mona-dev" />
          </Activity>,
        ),
      );
    fetchMock.mockImplementationOnce(json({ removed: false }));
    await show('visible');
    await act(async () => button(COPY.button)?.click());
    expect(document.querySelector('[role="alertdialog"]')).not.toBeNull();

    await show('hidden');
    fetchMock.mockReturnValueOnce(new Promise(() => {}));
    await show('visible');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(button(COPY.button)?.disabled).toBe(true);
    expect(document.querySelector('[role="alertdialog"]')).toBeNull();
  });

  describe('the focus after “Try again”', () => {
    const tryAgain = async (answer: () => Promise<Response>) => {
      fetchMock.mockImplementationOnce(json({}, 500));
      await mount();
      const again = button(COPY.tryAgain);
      again?.focus();
      let settle: () => void = () => {};
      fetchMock.mockImplementationOnce(() => new Promise<void>((resolve) => (settle = resolve)).then(answer));
      await act(async () => again?.click());
      expect(document.activeElement).toBe(again);
      await act(async () => settle());
      return again;
    };

    it('goes to the removal once it is on', async () => {
      await tryAgain(json({ removed: false }));
      expect(document.activeElement).toBe(button(COPY.button));
    });

    it('goes to the heading once the data turns out removed', async () => {
      await tryAgain(json({ removed: true }));
      expect(document.activeElement).toBe(container.querySelector('h1'));
    });

    it('goes to the heading when the session turns out ended', async () => {
      update.mockResolvedValueOnce(null);
      await tryAgain(json({}, 401));
      expect(document.activeElement).toBe(container.querySelector('h1'));
    });

    it('stays on the button after another failure', async () => {
      const again = await tryAgain(json({}, 500));
      expect(document.activeElement).toBe(again);
    });
  });

  it('keeps the status region in the page while it is empty, so what comes into it is said', async () => {
    fetchMock.mockImplementationOnce(json({ removed: false }));
    await mount();
    const region = container.querySelector('[role="status"]');
    expect(region?.textContent).toBe('');
    expect(region?.className).not.toContain('hidden');
  });

  describe('the removal', () => {
    const remove = async (answer: () => Promise<Response>) => {
      fetchMock.mockImplementationOnce(json({ removed: false }));
      await mount();
      await act(async () => button(COPY.button)?.click());
      const input = document.querySelector('#confirm-login') as HTMLInputElement;
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, 'mona-dev');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      fetchMock.mockImplementationOnce(answer);
      await act(async () =>
        document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
      );
      expect(fetchMock.mock.lastCall?.[1]).toMatchObject({
        method: 'POST',
        body: JSON.stringify({ confirm: 'mona-dev' }),
      });
    };
    const dialog = () => document.querySelector('[role="alertdialog"]');

    it('signs out once the data is removed', async () => {
      await remove(json({ status: 'removed', profile: true }));
      expect(signOut).toHaveBeenCalledExactlyOnceWith({ redirectTo: '/data-removed' });
      expect(toastError).not.toHaveBeenCalled();
    });

    it('offers the sign-in when the session had ended (401)', async () => {
      update.mockResolvedValueOnce(null);
      await remove(json({}, 401));
      expect(toastError).not.toHaveBeenCalled();
      expect(signOut).not.toHaveBeenCalled();
      expect(dialog()).toBeNull();
      expect(text()).toContain(COPY.signedOut);
      expect(update).toHaveBeenCalledOnce();
      await act(async () => button('Sign in with GitHub')?.click());
      expect(signIn).toHaveBeenCalledExactlyOnceWith(IDENTITY_PROVIDER);
    });

    it('says the data is removed when only the sign-out fails, and offers the sign-out again', async () => {
      signOut.mockRejectedValueOnce(new TypeError('offline')).mockResolvedValueOnce(undefined);
      await remove(json({ status: 'removed', profile: true }));
      expect(toastError).not.toHaveBeenCalled();
      expect(dialog()).toBeNull();
      expect(text()).toContain(COPY.removedTitle);
      expect(text()).toContain(COPY.signOutFailed);
      expect(button(COPY.removeSignIn)).toBeUndefined();
      await act(async () => button(COPY.signOut)?.click());
      expect(signOut).toHaveBeenCalledTimes(2);
    });

    it('says it did not finish after any other failure, and stays open', async () => {
      await remove(json({}, 502));
      expect(toastError).toHaveBeenCalledExactlyOnceWith(COPY.failed);
      expect(dialog()).not.toBeNull();
      expect(signOut).not.toHaveBeenCalled();
    });
  });

  it('asks nothing for a visitor who is not the owner', async () => {
    session.current = signedInAs('someone-else');
    await mount();

    expect(text()).toContain(COPY.notOwner('mona-dev'));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
