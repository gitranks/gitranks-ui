// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { takeDealSignIn } from './deal-sign-in';
import { offerTokenSignIn } from './token-sign-in';
import { TOKEN_PROVIDER } from '@/lib/auth/auth-providers';

const { signIn, error } = vi.hoisted(() => ({ signIn: vi.fn(), error: vi.fn() }));
vi.mock('next-auth/react', () => ({ signIn }));
vi.mock('sonner', () => ({ toast: { error } }));

const PAGE = 'repo:acme/fastqueue';

describe('offerTokenSignIn', () => {
  beforeEach(() => {
    signIn.mockReset();
    error.mockReset();
    sessionStorage.clear();
  });

  it('stays until closed, one at a time', () => {
    offerTokenSignIn();
    offerTokenSignIn(PAGE);
    for (const [message, options] of error.mock.calls) {
      expect(message).toBe('Your GitHub sign-in expired. Sign in again to refresh.');
      expect(options).toMatchObject({ id: 'token-sign-in', duration: Infinity, closeButton: true });
    }
  });

  it('keeps the press of the page it was offered on, only once its sign-in starts', () => {
    offerTokenSignIn(PAGE);
    expect(takeDealSignIn(PAGE, Date.now())).toBe(false);
    signIn.mockImplementationOnce(() => expect(sessionStorage.length).toBe(1));
    error.mock.calls[0][1].action.onClick();
    expect(signIn).toHaveBeenCalledExactlyOnceWith(TOKEN_PROVIDER);
    expect(takeDealSignIn(PAGE, Date.now())).toBe(true);
  });

  it('keeps nothing without a page', () => {
    offerTokenSignIn();
    error.mock.calls[0][1].action.onClick();
    expect(signIn).toHaveBeenCalledExactlyOnceWith(TOKEN_PROVIDER);
    expect(sessionStorage.length).toBe(0);
  });
});
