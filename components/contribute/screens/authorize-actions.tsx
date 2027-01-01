'use client';

import { signIn } from 'next-auth/react';
import { type ReactNode, useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { FaGithub } from 'react-icons/fa';

import { AuthorizeBuildNextStep, AuthorizeNextStep, SayWord } from './authorize-next-step';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { IDENTITY_PROVIDER, TOKEN_PROVIDER } from '@/lib/auth/auth-providers';
import { approveContributeOAuthAsReviewer } from '@/lib/contribute/review-sign-in.actions';
import { contributeErrorMessage } from '@/lib/workspace/errors';
import { approveContributeOAuth } from '@/lib/workspace/mcp/mcp-oauth.actions';
import {
  authorizeAgainHrefOf,
  authorizeCancelHrefOf,
  authorizeHrefOf,
  isSafeRedirect,
  REVIEW_PASSWORD_MAX,
  REVIEW_USERNAME_MAX,
} from '@/lib/workspace/mcp/oauth-consent';
import type { AuthMode } from '@/types/auth-mode.types';

const ACTION = 'min-h-11 px-5 font-semibold';

/** Cancel: a plain link through the MCP server, which tells the agent the user said no. Works signed out too. */
export function AuthorizeCancel({
  requestId,
  cancelUrl,
  label = 'Cancel',
}: {
  requestId: string;
  /** Where the request says Cancel goes. */
  cancelUrl?: string | null;
  label?: string;
}) {
  return (
    <Button asChild variant="outline" className={ACTION}>
      <a href={authorizeCancelHrefOf(requestId, cancelUrl)} data-authorize="cancel">
        {label}
      </a>
    </Button>
  );
}

/** Cancel once allowed: kept in its place, off, so the buttons' row does not change. */
function OffCancel() {
  return (
    <Button type="button" variant="outline" disabled className={ACTION} data-authorize="cancel">
      Cancel
    </Button>
  );
}

/** What Allow came to. The box is on the page from the start, so a screen reader hears the words that fill it. */
function AllowedStatus({ children }: { children: ReactNode }) {
  return (
    <p role="status" className={children ? 'text-sm font-medium' : 'sr-only'}>
      {children}
    </p>
  );
}

/**
 * Allow and Cancel. Allow connects the agent and finishes Contribute's setup (the lines above said what it says), then
 * the browser goes back to it, only to an address that passes the check (`https:`, `http:` to this computer, or an
 * app's own scheme): a server action's own redirect can't open an app's scheme, so the page assigns it. An app's scheme
 * leaves this page open, so it says what to ask the agent next. Once allowed, Cancel stays in its place, off, and what
 * to do next shows after the card's own lines (`children`), so nothing above it moves.
 */
export function AuthorizeActions({
  requestId,
  cancelUrl,
  clientName,
  next = 'contribute',
  children,
}: {
  requestId: string;
  cancelUrl?: string | null;
  /** The name the app gave itself; none, and the page says "the app". */
  clientName?: string;
  /**
   * What comes next, once allowed: Contribute's prompt to ask the agent, Build's start page, or nothing more, where the
   * card's own lines say it already.
   */
  next?: 'contribute' | 'build' | 'said';
  /** The card's lines under the buttons: they stay where they are when Allow goes through. */
  children?: ReactNode;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [left, setLeft] = useState(false);

  const allow = () => {
    startTransition(async () => {
      setError(null);
      // A call that throws is said as a failed one.
      const result: Awaited<ReturnType<typeof approveContributeOAuth>> = (await approveContributeOAuth(requestId).catch(
        () => null,
      )) ?? { ok: false, error: 'FAILED' };
      if (!result.ok) {
        setError(result.message ?? contributeErrorMessage(result.error));
        return;
      }
      if (!isSafeRedirect(result.data.redirectTo)) {
        setError("We can't send you back to this app: its address isn't one we allow.");
        return;
      }
      setLeft(true);
      window.location.assign(result.data.redirectTo);
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2.5">
        <Button type="button" onClick={allow} disabled={pending || left} className={ACTION} data-authorize="allow">
          {pending ? 'Allowing…' : 'Allow'}
        </Button>
        {left ? <OffCancel /> : <AuthorizeCancel requestId={requestId} cancelUrl={cancelUrl} />}
      </div>
      {error ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
      {children}
      <AllowedStatus>
        {left
          ? next === 'said'
            ? `Allowed. ${clientName ?? 'The app'} is connected.`
            : `Allowed. Go back to ${clientName ?? 'the app'}: it is connected.`
          : null}
      </AllowedStatus>
      {left && next === 'contribute' ? <AuthorizeNextStep clientName={clientName} /> : null}
      {left && next === 'build' ? <AuthorizeBuildNextStep /> : null}
    </div>
  );
}

/** Signed out: the identity sign-in (read-only profile and email), back to this page. */
export function AuthorizeSignIn({ requestId }: { requestId: string }) {
  const [pending, setPending] = useState(false);
  return (
    <div className="flex flex-wrap gap-2.5">
      <Button
        type="button"
        disabled={pending}
        className="min-h-11 gap-2.5 bg-foreground px-5 font-semibold text-background hover:bg-foreground/85"
        data-authorize="sign-in"
        onClick={() => {
          setPending(true);
          signIn(IDENTITY_PROVIDER, { redirectTo: authorizeHrefOf(requestId) }).catch(() => setPending(false));
        }}
      >
        <FaGithub aria-hidden="true" className="size-5" />
        Sign in with GitHub
      </Button>
      <AuthorizeCancel requestId={requestId} />
    </div>
  );
}

/**
 * Sends the person through GitHub's sign-in once more, at once, by the way they signed in, and back to this page: the
 * new session then says which GitHub account it is. GitHub is told which account, for a browser signed in there as
 * another one. The button does the same, for a browser that did not go by itself
 * or came back with Back.
 */
export function AuthorizeSignInAgain({
  requestId,
  login,
  authMode,
}: {
  requestId: string;
  login: string;
  authMode: AuthMode;
}) {
  const sent = useRef(false);

  const go = useCallback(() => {
    const provider = authMode === 'token' ? TOKEN_PROVIDER : IDENTITY_PROVIDER;
    // The page could not start the sign-in (offline): the button stays, to press again.
    signIn(provider, { redirectTo: authorizeAgainHrefOf(requestId) }, { login }).catch(() => undefined);
  }, [authMode, login, requestId]);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    go();
  }, [go]);

  return (
    <div className="flex flex-wrap gap-2.5">
      <Button type="button" onClick={go} className={ACTION} data-authorize="sign-in-again">
        Continue with GitHub
      </Button>
      <AuthorizeCancel requestId={requestId} />
    </div>
  );
}

/**
 * The directory reviewers' sign-in: the review account's username and password
 * allow this request as that account, with no session here; then the browser goes back to the app, as Allow's does.
 */
export function AuthorizeReviewSignIn({ requestId, children }: { requestId: string; children?: ReactNode }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [left, setLeft] = useState(false);

  const submit = (form: FormData) =>
    startTransition(async () => {
      setError(null);
      const result = await approveContributeOAuthAsReviewer(
        requestId,
        String(form.get('username') ?? ''),
        String(form.get('password') ?? ''),
      );
      if (!result.ok) {
        setError(result.message ?? contributeErrorMessage(result.error));
        return;
      }
      if (!isSafeRedirect(result.data.redirectTo)) {
        setError("We can't send you back to this app: its address isn't one we allow.");
        return;
      }
      setLeft(true);
      window.location.assign(result.data.redirectTo);
    });

  return (
    <form action={submit} className="flex flex-col gap-4" data-authorize="review-form">
      <div className="flex flex-col gap-2">
        <Label htmlFor="review-username">Username</Label>
        <Input
          id="review-username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={REVIEW_USERNAME_MAX}
          className="min-h-11"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="review-password">Password</Label>
        <Input
          id="review-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={REVIEW_PASSWORD_MAX}
          className="min-h-11"
        />
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Button type="submit" disabled={pending || left} className={ACTION} data-authorize="review-allow">
          {pending ? 'Signing in…' : 'Sign in and allow'}
        </Button>
        {left ? <OffCancel /> : <AuthorizeCancel requestId={requestId} />}
      </div>
      {error ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
      {children}
      <AllowedStatus>
        {left ? (
          <>
            Allowed. Go back to the app and say: <SayWord />
          </>
        ) : null}
      </AllowedStatus>
    </form>
  );
}
