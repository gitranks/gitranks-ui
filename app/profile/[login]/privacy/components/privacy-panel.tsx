'use client';

import { TriangleAlert } from 'lucide-react';
import { signIn, signOut, useSession } from 'next-auth/react';
import { type FormEvent, type RefObject, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { useRemovalStatus } from '../hooks/use-removal-status';
import { Link } from '@/components/shared/link/link';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { IDENTITY_PROVIDER } from '@/lib/auth/auth-providers';
import { CONTACT_EMAIL } from '@/lib/legal';
import { PRIVACY_COPY as COPY } from '@/lib/profile/privacy-copy';
import { loginFromPath } from '@/lib/routing/login-from-path';
import { forgetHeroApplication } from '@/lib/unsung-hero/hero-application-cookie';

const isOwner = (sessionLogin: string | undefined, login: string) =>
  !!sessionLogin && sessionLogin.toLowerCase() === loginFromPath(login).toLowerCase();

/** The Privacy tab's body: what GitRanks holds, and the removal, for the signed-in owner only. */
export function PrivacyPanel({ login }: { login: string }) {
  const { data: session, status } = useSession();
  const owner = isOwner(session?.user.githubLogin, login);
  const { status: removal, retry, settle } = useRemovalStatus(owner);
  const removed = owner && (removal === 'removed' || removal === 'removed-now');
  const heading = useRef<HTMLHeadingElement>(null);
  const removeButton = useRef<HTMLButtonElement>(null);
  // Set by a press whose control may go with its answer: the focus then moves to what the answer is about.
  const pressed = useRef(false);

  useEffect(() => {
    if (!pressed.current || (owner && (removal === 'retrying' || removal === 'loading'))) return;
    pressed.current = false;
    // A second failure keeps "Try again" and its focus; a focus moved elsewhere meanwhile is left there.
    if (document.activeElement && document.activeElement !== document.body) return;
    (owner && removal === 'kept' ? removeButton : heading).current?.focus();
  }, [owner, removal]);

  const onRetry = () => {
    pressed.current = true;
    retry();
  };
  const onSettled = (next: 'signed-out' | 'removed-now') => {
    pressed.current = true;
    settle(next);
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pb-16">
      <h1 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">
        {removed ? COPY.removedTitle : COPY.title}
      </h1>
      {status === 'loading' ? null : !session || (owner && removal === 'signed-out') ? (
        <div className="flex flex-col items-start gap-4">
          <p>{COPY.signedOut}</p>
          <Button onClick={() => signIn(IDENTITY_PROVIDER)}>Sign in with GitHub</Button>
          <EmailNote />
        </div>
      ) : !owner ? (
        <p>{COPY.notOwner(loginFromPath(login))}</p>
      ) : removal === 'removed-now' ? (
        <StillSignedInPanel />
      ) : removed ? (
        <RemovedPanel login={session.user.githubLogin as string} onSettled={onSettled} />
      ) : (
        <OwnerPanel
          login={session.user.githubLogin as string}
          ready={removal === 'kept'}
          failed={removal === 'failed' || removal === 'retrying'}
          retrying={removal === 'retrying'}
          onRetry={onRetry}
          onSettled={onSettled}
          removeButton={removeButton}
        />
      )}
    </main>
  );
}

function EmailNote() {
  return (
    <p className="text-sm text-muted-foreground">
      {COPY.emailNote} <Link href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</Link> ·{' '}
      <Link href="/privacy#removal">How removal works</Link>
    </p>
  );
}

/** The removal went through but the sign-out did not: only that is left to do. */
function StillSignedInPanel() {
  const leave = () => signOut({ redirectTo: '/data-removed' }).catch(() => toast.error(COPY.signOutFailed));

  return (
    <div className="flex flex-col items-start gap-4">
      <p>
        {COPY.removedText} <Link href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</Link>
      </p>
      <p>{COPY.signOutFailed}</p>
      <Button onClick={leave}>{COPY.signOut}</Button>
    </div>
  );
}

/** What a removal found that the page shows: the session had ended, or the data is gone but the sign-out failed. */
type OnSettled = (next: 'signed-out' | 'removed-now') => void;

/**
 * A removed account signed in again: GitRanks holds nothing but that new sign-in, which can go the same way (the
 * removal runs again and finds only it).
 */
function RemovedPanel({ login, onSettled }: { login: string; onSettled: OnSettled }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col items-start gap-4">
      <p>
        {COPY.removedText} <Link href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</Link>
      </p>
      <p>{COPY.signInAgain}</p>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        {COPY.removeSignIn}
      </Button>
      <RemovalDialog login={login} open={open} onOpenChange={setOpen} onSettled={onSettled} />
    </div>
  );
}

type OwnerPanelProps = {
  login: string;
  /** The server said the data is still here: only then can it be removed. */
  ready: boolean;
  /** That could not be read, and is not known yet. */
  failed: boolean;
  /** It is asked again. */
  retrying: boolean;
  onRetry: () => void;
  onSettled: OnSettled;
  removeButton: RefObject<HTMLButtonElement | null>;
};

function OwnerPanel({ login, ready, failed, retrying, onRetry, onSettled, removeButton }: OwnerPanelProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col items-start gap-4">
      <p>{COPY.intro}</p>
      <div className="flex flex-col gap-2">
        <p>Removing it deletes:</p>
        <ul className="flex list-disc flex-col gap-1 pl-6">
          {COPY.removes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <p className="text-sm text-muted-foreground">
        What stays, and why: <Link href="/privacy#removal">Privacy policy</Link>.
      </p>
      <Button ref={removeButton} variant="destructive" disabled={!ready} onClick={() => setOpen(true)}>
        {COPY.button}
      </Button>
      {/* Always there, empty or not: a screen reader says only what changes in a region it knows. */}
      <div role="status" className="flex flex-wrap items-center gap-3">
        {failed ? (
          <>
            <p className="text-sm text-muted-foreground">{COPY.statusFailed}</p>
            {/* Not `disabled` while it asks: that would drop the focus. */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-disabled={retrying}
              onClick={() => {
                if (!retrying) onRetry();
              }}
              className="aria-disabled:cursor-wait aria-disabled:opacity-70"
            >
              {retrying ? COPY.checking : COPY.tryAgain}
            </Button>
          </>
        ) : null}
      </div>
      {/* Not on a status read again: it is back once the server says the data is still here. */}
      <RemovalDialog login={login} open={open && ready} onOpenChange={setOpen} onSettled={onSettled} />
    </div>
  );
}

/** The confirmation: a bold warning, the login typed in, then the removal and a sign-out. */
export function RemovalDialog({
  login,
  open,
  onOpenChange,
  onSettled,
}: {
  login: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSettled: OnSettled;
}) {
  const [typed, setTyped] = useState('');
  const [removing, setRemoving] = useState(false);
  const matches = typed.trim().toLowerCase() === login.toLowerCase();

  // The confirmation is typed each time: a cancelled dialog opens empty again.
  const close = () => {
    if (removing) return;
    setTyped('');
    onOpenChange(false);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!matches || removing) return;
    setRemoving(true);
    try {
      const res = await fetch('/api/me/data-removal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: typed.trim() }),
      });
      if (res.status === 401) {
        onSettled('signed-out');
        return;
      }
      if (!res.ok) {
        toast.error(COPY.failed);
        setRemoving(false);
        return;
      }
    } catch {
      toast.error(COPY.failed);
      setRemoving(false);
      return;
    }

    // The data is gone from here on, whatever becomes of the sign-out.
    forgetHeroApplication();
    try {
      await signOut({ redirectTo: '/data-removed' });
    } catch {
      onSettled('removed-now');
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
      {/* An alert dialog: a destructive step the user confirms. */}
      <DialogContent role="alertdialog">
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{COPY.dialogTitle}</DialogTitle>
            <DialogDescription asChild>
              <div className="flex gap-3 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-left text-destructive">
                <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
                {/* The colour on the text itself: the description's own muted colour would win over the box's. */}
                <strong className="font-bold text-destructive">{COPY.warning}</strong>
              </div>
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor="confirm-login">{COPY.confirmLabel(login)}</Label>
            <Input
              id="confirm-login"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              disabled={removing}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" disabled={removing} onClick={close}>
              {COPY.cancel}
            </Button>
            <Button type="submit" variant="destructive" disabled={!matches || removing}>
              {removing ? COPY.removing : COPY.confirmButton}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
