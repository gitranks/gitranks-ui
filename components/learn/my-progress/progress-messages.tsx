import Link from 'next/link';
import type { ReactNode, Ref } from 'react';

import { Box } from './progress-frame';
import { Button } from '@/components/ui/button';
import { LEARN_COURSES_PATH } from '@/lib/learn/paths';

/** A page with nothing to list: its title, a line, and its one way on, in a dashed box. */
export function ProgressMessage({
  state,
  title,
  text,
  titleRef,
  children,
}: {
  state: string;
  title: string;
  text: string;
  titleRef?: Ref<HTMLHeadingElement>;
  children?: ReactNode;
}) {
  return (
    <section className="flex flex-col items-start gap-3 rounded-xl border border-dashed p-6" data-my-progress={state}>
      <h1 ref={titleRef} tabIndex={-1} className="m-0 text-lg font-semibold outline-none">
        {title}
      </h1>
      <p className="m-0 max-w-[64ch] text-sm text-muted-foreground">{text}</p>
      {children}
    </section>
  );
}

/** A visitor, or a session that ended while the page was up: progress is the person's own, so the way in is to sign in. */
export function ProgressVisitor({
  ended = false,
  titleRef,
  onSignIn,
}: {
  ended?: boolean;
  titleRef?: Ref<HTMLHeadingElement>;
  onSignIn: () => void;
}) {
  return (
    <ProgressMessage
      state={ended ? 'ended' : 'visitor'}
      titleRef={titleRef}
      title={ended ? 'Sign in again to see your progress' : 'Your progress needs an account'}
      text={
        ended
          ? 'Your session ended. Sign in, and you come back here.'
          : 'Without an account nothing is saved, so there is nothing to show here.'
      }
    >
      <Button type="button" size="lg" className="min-h-11 font-semibold" onClick={onSignIn}>
        Sign in with GitHub
      </Button>
    </ProgressMessage>
  );
}

/** Signed in, nothing learned and nothing marked: no boxes and no switch, one way on. */
export function ProgressEmpty({ titleRef }: { titleRef?: Ref<HTMLHeadingElement> }) {
  return (
    <ProgressMessage
      state="empty"
      titleRef={titleRef}
      title="Your progress starts with your first lesson"
      text="This page counts the lessons you learn, shows how well they stay, and lists your fixes."
    >
      <Button asChild size="lg" className="min-h-11 font-semibold">
        <Link href={LEARN_COURSES_PATH}>Pick your first course</Link>
      </Button>
    </ProgressMessage>
  );
}

/** A session whose progress did not come: nothing is lost, and the way to read it again. */
export function ProgressFailed({ titleRef, onReload }: { titleRef?: Ref<HTMLHeadingElement>; onReload: () => void }) {
  return (
    <ProgressMessage
      state="failed"
      titleRef={titleRef}
      title="Your progress did not load"
      text="Nothing is lost; we could not read it just now. Try again in a minute."
    >
      <Button type="button" size="lg" className="min-h-11 font-semibold" onClick={onReload}>
        Try again
      </Button>
    </ProgressMessage>
  );
}

/** The two boxes while the person's progress is on its way: their places at their size, empty. */
export function ProgressPending() {
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2" aria-busy="true" data-my-progress="pending">
      <span className="sr-only" role="status">
        Loading your progress…
      </span>
      <Box id="my-progress-lessons" title="Lessons">
        <div className="min-h-56" />
      </Box>
      <Box id="my-progress-days" title="Days">
        <div className="min-h-56" />
      </Box>
    </div>
  );
}
