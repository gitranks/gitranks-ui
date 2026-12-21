import type { Route } from 'next';
import Link from 'next/link';
import { Fragment } from 'react';

import type { NextStrip as NextStripState } from '@/lib/interviews/next';
import { INTERVIEWS_HOME_PATH, interviewPlanPath } from '@/lib/interviews/paths';
import type { InterviewPlanPage } from '@/lib/interviews/plan-page';
import { cn } from '@/lib/utils';

/** A part's square: learned, or not yet. */
const SQUARE = {
  done: 'bg-[color-mix(in_oklch,var(--primary)_28%,var(--muted))]',
  open: 'bg-muted',
} as const;

type Crumb = { label: string; href?: Route };

function Crumbs({ crumbs, className }: { crumbs: readonly Crumb[]; className?: string }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn('flex min-w-0 flex-wrap items-center gap-2 text-sm text-muted-foreground', className)}
    >
      {crumbs.map((crumb, index) => (
        <Fragment key={`${crumb.label}-${index}`}>
          {index ? <span aria-hidden="true">/</span> : null}
          {crumb.href ? (
            <Link href={crumb.href} className="whitespace-nowrap hover:underline">
              {crumb.label}
            </Link>
          ) : (
            <span className="font-medium whitespace-nowrap text-foreground" aria-current="page">
              {crumb.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}

/** The strip's words: a number in figures, then the rest ("3 of 4 parts done", "11 of 11 learned"). */
function StripWords({ words, className }: { words: NextStripState['words']; className?: string }) {
  return (
    <span className={cn('whitespace-nowrap', className)}>
      {words.number === null ? null : (
        <span className="font-mono font-semibold text-foreground tabular-nums">{words.number}</span>
      )}
      {words.tail}
    </span>
  );
}

/**
 * The strip of the connecting screen, under the site's header: the way back (Interviews, the plan, the round of the
 * part just done) and, on the right, the round's parts as squares with how many are done. On a phone the way back is
 * short and names the part just done ("Northwind interview / Graphs"), with its lessons ("11 of 11 learned").
 */
export function NextStrip({ plan, strip }: { plan: InterviewPlanPage; strip: NextStripState | null }) {
  const planPath = interviewPlanPath(plan.company.slug, plan.slug);
  const here: Crumb[] = strip?.round ? [{ label: `Round ${strip.round.number} · ${strip.round.title}` }] : [];
  // A phone names the part just done; with no such part, the round.
  const phone: Crumb[] = strip?.part ? [{ label: strip.part.name }] : here;
  return (
    <div className="border-b bg-background" data-player-strip="" data-next-strip="">
      <div className="mx-auto flex min-h-11 w-full max-w-7xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-4 py-2.5">
        <Crumbs
          className="max-sm:hidden"
          crumbs={[
            { label: 'Interviews', href: INTERVIEWS_HOME_PATH },
            { label: `${plan.company.name} · ${plan.name}`, href: here.length ? planPath : undefined },
            ...here,
          ]}
        />
        <Crumbs
          className="sm:hidden"
          crumbs={[{ label: `${plan.company.name} interview`, href: phone.length ? planPath : undefined }, ...phone]}
        />
        {strip?.part?.words.tail ? (
          <span className="text-sm text-muted-foreground sm:hidden" data-next-part-words="">
            <StripWords words={strip.part.words} />
          </span>
        ) : null}
        {strip?.parts.length ? (
          <span
            className={cn('flex items-center gap-3 text-sm text-muted-foreground', strip.part && 'max-sm:hidden')}
            data-next-parts=""
          >
            <span className="flex items-center gap-1.5 max-sm:hidden" aria-hidden="true">
              {strip.parts.map((done, index) => (
                // Squares never move: the index is the part.
                <span
                  key={index}
                  data-part-square={done ? 'done' : 'open'}
                  className={cn('inline-block size-4 rounded-[4px]', done ? SQUARE.done : SQUARE.open)}
                />
              ))}
            </span>
            <StripWords words={strip.words} />
          </span>
        ) : null}
      </div>
    </div>
  );
}
