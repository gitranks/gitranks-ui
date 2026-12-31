import type { ReactNode } from 'react';

/** A findings address with no page to show: what is the matter, in fixed words, and nothing of the page. */
export const FindingsNotice = ({ title, text, children }: { title: string; text: string; children?: ReactNode }) => (
  <main className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 pt-12 pb-16">
    <h1 className="text-3xl font-semibold text-balance md:text-4xl">{title}</h1>
    <p className="max-w-prose text-muted-foreground">{text}</p>
    {children ? <p>{children}</p> : null}
  </main>
);

export const FINDINGS_WAIT_TITLE = 'This page cannot be shown right now';

/** The state of the page, or the page itself, could not be read. */
export const FindingsWait = () => <FindingsNotice title={FINDINGS_WAIT_TITLE} text="Try again in a minute." />;
