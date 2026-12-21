'use client';

import type { ReactNode, Ref } from 'react';

/** A message in the page's place (signed out, a session that ended, a read that failed), with its one button. */
export function MineMessage({
  state,
  title,
  text,
  titleRef,
  children,
}: {
  state: 'visitor' | 'ended' | 'failed';
  title: string;
  text: string;
  titleRef?: Ref<HTMLHeadingElement>;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3" data-build-mine={state}>
      <h2 ref={titleRef} tabIndex={-1} className="m-0 text-xl font-bold tracking-tight outline-none">
        {title}
      </h2>
      <p className="m-0 text-sm text-muted-foreground">{text}</p>
      <div>{children}</div>
    </div>
  );
}

/** The lists' place while the person's builds are on their way. */
export function MinePending() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" data-build-mine="pending">
      <span className="sr-only" role="status">
        Loading your builds…
      </span>
      <div className="h-7 w-40 rounded-md bg-muted motion-safe:animate-pulse" />
      <div className="h-28 rounded-lg border bg-card" />
    </div>
  );
}
