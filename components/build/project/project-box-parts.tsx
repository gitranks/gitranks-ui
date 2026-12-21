import { Check, Star } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import type { BuildMine } from '@/lib/build/build-mine';
import { startedWords } from '@/lib/build/home';
import { dayOf, languageNameOf } from '@/lib/build/project';

/** The box's frame: the title with a few words on its right, then what the state draws. */
export function Box({
  kind,
  title,
  aside = null,
  tail = null,
  children,
}: {
  kind: string;
  title: ReactNode;
  aside?: string | null;
  /** The line that names the person's other build of the project, last in the box. */
  tail?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      data-project-box={kind}
      aria-label="What to do now"
      className="flex flex-col gap-3 rounded-xl border bg-card p-4.5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="m-0 text-base font-semibold">{title}</h2>
        {aside && <span className="text-sm text-muted-foreground">{aside}</span>}
      </div>
      {children}
      {tail}
    </section>
  );
}

export const Words = ({ children }: { children: ReactNode }) => (
  <p className="m-0 text-sm text-muted-foreground">{children}</p>
);

export const Quiet = ({ children }: { children: ReactNode }) => (
  <p data-project-box-quiet className="m-0 text-xs text-muted-foreground">
    {children}
  </p>
);

export const Actions = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-3">{children}</div>
);

export const TextLink = ({ href, children }: { href: Route; children: ReactNode }) => (
  <Link href={href} className="font-medium text-link hover:underline">
    {children}
  </Link>
);

/** The main button of a view. */
export const Main = ({
  href,
  size = 'lg',
  children,
}: {
  href: Route;
  size?: 'lg' | 'default';
  children: ReactNode;
}) => (
  <Button asChild size={size} className="font-semibold">
    <Link href={href}>{children}</Link>
  </Button>
);

/** A mark of a build, as a small chip. */
export function Chip({ kind, children }: { kind: 'answered' | 'parts' | 'repeated'; children: ReactNode }) {
  if (kind === 'repeated') {
    return (
      <span
        data-project-chip={kind}
        className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning-soft-foreground shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--warning)_35%,transparent)]"
      >
        <Star aria-hidden="true" className="size-3.5 fill-current text-warning" />
        {children}
      </span>
    );
  }
  if (kind === 'answered') {
    return (
      <span
        data-project-chip={kind}
        className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-soft-foreground"
      >
        <Check aria-hidden="true" className="size-4" />
        {children}
      </span>
    );
  }
  return (
    <span
      data-project-chip={kind}
      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium text-muted-foreground"
    >
      {children}
    </span>
  );
}

/** "TypeScript · last step 26 Nov": the build's language and when it last moved; "started 26 Nov" with no step passed. */
export const movedAsideOf = (build: BuildMine, zone?: string) =>
  `${languageNameOf(build.language)} · ${build.stepsDone.length ? `last step ${dayOf(build.lastStepAt, zone)}` : startedWords(build.lastStepAt, zone)}`;
