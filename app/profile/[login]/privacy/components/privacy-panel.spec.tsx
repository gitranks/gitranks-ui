// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PrivacyPanel } from './privacy-panel';
import { IDENTITY_PROVIDER } from '@/lib/auth/auth-providers';
import { PRIVACY_COPY as COPY } from '@/lib/profile/privacy-copy';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const { signIn, session } = vi.hoisted(() => ({
  signIn: vi.fn(),
  session: { current: { data: null, status: 'loading' } as { data: unknown; status: string } },
}));

vi.mock('next-auth/react', () => ({ useSession: () => session.current, signIn, signOut: vi.fn() }));
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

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
    signIn.mockReset();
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
    expect(again?.disabled).toBe(true);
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

  it('asks nothing for a visitor who is not the owner', async () => {
    session.current = signedInAs('someone-else');
    await mount();

    expect(text()).toContain(COPY.notOwner('mona-dev'));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
