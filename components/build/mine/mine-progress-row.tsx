'use client';

import Link from 'next/link';
import { type KeyboardEvent, useEffect, useRef } from 'react';

import { ACTIONS_CLASS, BUTTON_CLASS, Meta, QUIET_CLASS, ROW_CLASS, TEXT_CLASS, TITLE_CLASS } from './mine-row-parts';
import { Button } from '@/components/ui/button';
import { placeWordsOf } from '@/lib/build/home';
import { type MineProgressRow, type MineSquare, mineProjectHref, removeQuestionOf } from '@/lib/build/mine';
import { cn } from '@/lib/utils';

const SQUARE_CLASS: Record<MineSquare, string> = {
  done: 'bg-brand-soft-foreground',
  current: 'bg-brand-soft shadow-[inset_0_0_0_2px_var(--brand-soft-foreground)]',
  to_come: 'bg-muted shadow-[inset_0_0_0_1px_var(--border)]',
};

/** One square a step: passed, the one to do, the ones to come. The line beside it says the same in words. */
function Squares({ squares }: { squares: MineSquare[] }) {
  return (
    <span className="pt-0.5">
      <span className="flex flex-wrap items-center gap-[5px]" aria-hidden="true" data-build-squares>
        {squares.map((square, index) => (
          <span key={index} data-square={square} className={cn('block size-3.5 rounded-[3px]', SQUARE_CLASS[square])} />
        ))}
      </span>
    </span>
  );
}

/** What a row of a build in progress is doing: shown, asking whether to remove it, removing, or refused. */
export type RemoveStep = 'asking' | 'removing' | 'failed';

/**
 * A build in progress: the project, the language, the step, when the last step was, the squares; "Remove" and "Open".
 * "Remove" asks in the row's own place, and "Keep it" puts the row back as it was. A built project's optional part in
 * progress has no "Remove": a built project is kept.
 */
export function ProgressRow({
  row,
  remove,
  onAsk,
  onKeep,
  onConfirm,
}: {
  row: MineProgressRow;
  remove: RemoveStep | null;
  onAsk: () => void;
  onKeep: () => void;
  onConfirm: () => void;
}) {
  const keep = useRef<HTMLButtonElement>(null);
  const ask = useRef<HTMLButtonElement>(null);
  const asked = useRef(false);
  useEffect(() => {
    // The question takes the focus on its safe answer, and again when removing failed; "Keep it" gives it back to
    // "Remove".
    if ((remove === 'asking' && !asked.current) || remove === 'failed') keep.current?.focus();
    if (remove === null && asked.current) ask.current?.focus();
    asked.current = remove !== null;
  }, [remove]);

  const name = (
    <Link href={mineProjectHref(row.project)} className={TITLE_CLASS}>
      {row.project.name}
    </Link>
  );
  if (remove) {
    // Escape answers the question as "Keep it".
    const keepOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && remove !== 'removing') onKeep();
    };
    return (
      <li data-build-mine-row="progress" data-build={row.build} data-remove={remove}>
        <div className={cn(ROW_CLASS, 'bg-destructive/6')}>
          <div className={TEXT_CLASS}>
            {name}
            <span className="text-sm" role={remove === 'failed' ? 'alert' : undefined}>
              {remove === 'failed' ? 'The build was not removed. Try again in a minute.' : removeQuestionOf(row.passed)}
            </span>
          </div>
          <div className={ACTIONS_CLASS}>
            <Button
              type="button"
              variant="destructive"
              className={BUTTON_CLASS}
              disabled={remove === 'removing'}
              aria-busy={remove === 'removing'}
              onClick={onConfirm}
              onKeyDown={keepOnEscape}
            >
              Remove the build
            </Button>
            <Button
              ref={keep}
              type="button"
              variant="outline"
              className={BUTTON_CLASS}
              disabled={remove === 'removing'}
              onClick={onKeep}
              onKeyDown={keepOnEscape}
            >
              Keep it
            </Button>
          </div>
        </div>
      </li>
    );
  }
  return (
    <li data-build-mine-row="progress" data-build={row.build}>
      <div className={ROW_CLASS}>
        <div className={TEXT_CLASS}>
          {name}
          <Meta
            parts={[
              row.language,
              placeWordsOf({ step: { number: row.step }, of: row.of, part: row.part }),
              ...(row.lastStep ? [`${row.started ? 'started' : 'last step'} ${row.lastStep}`] : []),
            ]}
          />
          <Squares squares={row.squares} />
        </div>
        <div className={ACTIONS_CLASS}>
          {row.part ? null : (
            <button ref={ask} type="button" className={QUIET_CLASS} onClick={onAsk}>
              Remove<span className="sr-only">: {`${row.project.name}, ${row.language}`}</span>
            </button>
          )}
          <Button asChild variant="outline" className={BUTTON_CLASS}>
            <Link href={mineProjectHref(row.project)}>
              Open<span className="sr-only">: {row.project.name}</span>
            </Link>
          </Button>
        </div>
      </div>
    </li>
  );
}
