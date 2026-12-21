'use client';

import { Check, Star } from 'lucide-react';
import Link from 'next/link';

import { ACTIONS_CLASS, BUTTON_CLASS, Meta, QUIET_CLASS, ROW_CLASS, TEXT_CLASS, TITLE_CLASS } from './mine-row-parts';
import { ShareButton } from '@/components/shared/share-button';
import { type MineBuiltRow, mineProjectHref } from '@/lib/build/mine';
import { cn } from '@/lib/utils';

const PILL_CLASS = 'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold';

/** The marks of a built project, gold first. */
function Marks({ row }: { row: MineBuiltRow }) {
  if (!row.repeated && !row.answeredEveryStep) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 pt-0.5" data-build-marks>
      {row.repeated ? (
        <span
          data-mark="repeated"
          className={cn(
            PILL_CLASS,
            'bg-warning-soft text-warning-soft-foreground shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--warning)_35%,transparent)]',
          )}
        >
          <Star aria-hidden="true" className="size-3.5 fill-current text-warning" />
          Repeated after a week
        </span>
      ) : null}
      {row.answeredEveryStep ? (
        <span data-mark="answered" className={cn(PILL_CLASS, 'bg-brand-soft text-brand-soft-foreground')}>
          <Check aria-hidden="true" className="size-4" />
          Answered every step
        </span>
      ) : null}
    </div>
  );
}

/** A built project: when, the score, the parts, the marks and the gold test; "Your answers" and Share. */
export function BuiltRow({ row }: { row: MineBuiltRow }) {
  const href = mineProjectHref(row.project);
  return (
    <li data-build-mine-row="built" data-build={row.build}>
      <div className={ROW_CLASS}>
        <div className={TEXT_CLASS}>
          <Link href={href} className={TITLE_CLASS}>
            <Check aria-hidden="true" className="size-4 text-positive" />
            {row.project.name}
          </Link>
          <Meta parts={row.meta} />
          <Marks row={row} />
          {row.gold ? (
            <span className="text-sm text-muted-foreground" data-build-gold>
              {row.gold}
            </span>
          ) : null}
        </div>
        <div className={ACTIONS_CLASS}>
          <Link href={row.answersHref} className={cn(QUIET_CLASS, 'inline-flex items-center')}>
            Your answers<span className="sr-only">: {`${row.project.name}, ${row.meta[0] ?? ''}`}</span>
          </Link>
          <ShareButton href={href} title={row.project.name} className={BUTTON_CLASS} />
        </div>
      </div>
    </li>
  );
}
