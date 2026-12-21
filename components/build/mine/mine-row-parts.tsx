'use client';

import type { ReactNode } from 'react';

export const LIST_CLASS = 'm-0 list-none divide-y overflow-hidden rounded-lg border bg-card p-0';
export const ROW_CLASS = 'flex flex-wrap items-center justify-between gap-x-4 gap-y-3 p-4';
export const TEXT_CLASS = 'flex min-w-0 flex-[1_1_260px] flex-col gap-1.5';
export const ACTIONS_CLASS = 'flex flex-none flex-wrap items-center gap-3';
export const TITLE_CLASS = 'inline-flex items-center gap-1.5 text-base font-semibold hover:underline';
export const QUIET_CLASS = 'text-xs text-muted-foreground hover:text-foreground hover:underline max-sm:min-h-11';
export const BUTTON_CLASS = 'font-semibold max-sm:min-h-11';

/** A list's heading, with an optional line under it. */
export function Section({
  id,
  title,
  line,
  children,
}: {
  id: string;
  title: string;
  line?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3" aria-labelledby={id} data-build-mine-section={id}>
      <div className="flex flex-col gap-1">
        <h2 id={id} tabIndex={-1} className="m-0 text-xl font-bold tracking-tight outline-none">
          {title}
        </h2>
        {line ? <p className="m-0 text-sm text-muted-foreground max-sm:hidden">{line}</p> : null}
      </div>
      {children}
    </section>
  );
}

/** The parts of a row's line, with a dot between them that a screen reader skips. */
export function Meta({ parts }: { parts: string[] }) {
  return (
    <span className="text-sm text-muted-foreground">
      {parts.map((part, index) => (
        <span key={part}>
          {index > 0 ? <span aria-hidden="true"> · </span> : null}
          {part}
        </span>
      ))}
    </span>
  );
}
