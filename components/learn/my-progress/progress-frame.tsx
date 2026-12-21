import type { ReactNode } from 'react';

import { SQUARE_CLASS } from '@/components/learn/course/course-marks';
import { countWords } from '@/lib/learn/course';
import type { DepthRow } from '@/lib/learn/my-progress';
import { cn } from '@/lib/utils';

/*
 * My progress as the design catalogue draws it, from plain data, one file a part: the boxes "Lessons" and "Days"
 * (`lessons-box.tsx`, `days-box.tsx`), the switch of views (`view-head.tsx`), the course cards (`my-courses.tsx`),
 * `history.tsx`, and the pages with nothing to list (`progress-messages.tsx`: a visitor, nothing yet, a read that
 * failed). What they share is here. The live page (`my-progress-live.tsx`) moves them; the catalogue draws each state
 * from a fixture. Every place keeps its size while the person's side is on its way.
 */

/** The page's frame: the boxes, then the switch and its view, one under the other. */
export const MY_PROGRESS_MAIN_CLASS = 'mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pt-6 pb-16 sm:gap-6 sm:pt-8';

/** A number as the boards write it: the mono face, in the text's colour. */
export function Figure({ count }: { count: number }) {
  return <span className="font-mono font-semibold text-foreground tabular-nums">{countWords(count)}</span>;
}

/** A depth's colour, as the course's squares have it. */
export const DEPTH_CLASS: Record<DepthRow['kind'], string> = {
  learned: SQUARE_CLASS.learned,
  practised: SQUARE_CLASS.practised,
  mastered: SQUARE_CLASS.mastered,
  known: SQUARE_CLASS.known,
};

/** A square of the legend or of a row: a depth's colour. */
export function Swatch({ kind, size = 12 }: { kind: DepthRow['kind']; size?: 10 | 12 }) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block shrink-0 rounded-[3px]', size === 12 ? 'size-3' : 'size-2.5', DEPTH_CLASS[kind])}
    />
  );
}

/** A box at the top: its small title, what sits beside it, then its content. */
export function Box({
  id,
  title,
  side,
  children,
}: {
  id: string;
  title: string;
  side?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex min-h-5 items-center justify-between gap-3">
        <h2 id={id} className="m-0 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          {title}
        </h2>
        {side}
      </div>
      {children}
    </section>
  );
}
