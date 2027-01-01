import { ArrowUpRight, Check } from 'lucide-react';

import { IssueScoreLines } from './issue-score';
import { Button } from '@/components/ui/button';
import {
  EnterKey,
  IssueHints,
  LessonLine,
  MaskedIssueFacts,
  type MaskedIssueLesson,
} from '@/components/workspace/masked-issue/facts';
import { RefChips } from '@/components/workspace/ui/ref-chips';
import { cn } from '@/lib/utils';
import type {
  FullIssueFieldsFragment,
  IssuePageFieldsFragment,
  MaskedIssueFieldsFragment,
} from '@/lib/workspace/graphql/issue-page.generated';
import { clockOf, starsTextOf } from '@/lib/workspace/issue/masked-issue';

/**
 * Where a step of the issue page stands: the page's main step now (`main`), one that comes after it (`later`), or done
 * (`done`).
 */
export type StepState = 'main' | 'later' | 'done';

/** A step's mark: its number, filled while it is the page's main step, or a check once it is done. */
export function StepMark({ n, state }: { n: number; state: StepState }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-6 flex-none items-center justify-center rounded-full text-xs font-bold',
        state === 'main' && 'bg-primary text-primary-foreground',
        state === 'later' && 'bg-muted text-muted-foreground',
        state === 'done' && 'bg-muted text-positive',
      )}
      data-step-mark={state}
    >
      {state === 'done' ? <Check className="size-3.5" /> : n}
    </span>
  );
}

/** The box of a step: the brand's border while it is the page's main step, a plain one otherwise. */
export const stepBoxOf = (state: StepState) =>
  cn('flex min-w-0 flex-col rounded-xl bg-card p-5', state === 'main' ? 'border-2 border-primary' : 'border');

/**
 * The read link's press: the page marks it, then the focus moves on to "Start fixing it" (or off the link when the page
 * has no start), so Enter on the way back from GitHub starts the fix instead of opening the issue again.
 */
function readThen(onRead?: () => void) {
  onRead?.();
  const next = document.getElementById('start-fixing-title');
  if (next) next.focus();
  else if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

/**
 * Step 1 of a held issue's page: the issue in full and one way to read it, "Read the issue on GitHub", which opens the
 * whole thread in a new tab. Until it is opened this is the page's main step (the brand's border, the filled button,
 * Enter). Once opened (`readAt`) it stays in place, quiet: a check, when it was opened, and "Open it again".
 */
export function ReadStep({
  masked,
  full,
  score,
  lesson,
  colors,
  readAt,
  timeZone,
  onRead,
  quiet = false,
  readLine,
}: {
  masked: MaskedIssueFieldsFragment | null;
  full: FullIssueFieldsFragment;
  /** The issue's score, beside its kind, opening to its lines. */
  score?: IssuePageFieldsFragment['issueScore'];
  lesson: MaskedIssueLesson | null;
  colors?: Readonly<Record<string, string>>;
  /** When the issue was opened on GitHub from this page; null: not yet. */
  readAt: string | null;
  timeZone?: string;
  onRead?: () => void;
  /** Nothing to start here (someone else works on it, it left the pool, it is not on the list): a plain step. */
  quiet?: boolean;
  /** The line beside the link, in place of what reading it shows. */
  readLine?: string;
}) {
  const read = readAt !== null;
  const plain = read || quiet;
  const stars = starsTextOf(full.stars);
  const extra = full.agreementToSign === false ? ['No agreement to sign'] : [];
  return (
    <section
      className={cn(stepBoxOf(read ? 'done' : quiet ? 'later' : 'main'), 'gap-4')}
      aria-labelledby="read-step-title"
      data-issue-card="full"
      data-read={read ? '' : undefined}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <StepMark n={1} state={read ? 'done' : quiet ? 'later' : 'main'} />
        <p id="read-step-title" className="m-0 text-lg font-semibold">
          Read the issue
        </p>
        {read ? (
          <span className="text-sm text-muted-foreground" data-read-at="">
            Opened on GitHub at {clockOf(readAt, timeZone)}
          </span>
        ) : null}
      </div>
      <div className="flex flex-col gap-3 sm:pl-9">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <RefChips repo={full.repo} issue={full.number} />
          {stars ? <span>{stars}</span> : null}
        </div>
        {masked ? <MaskedIssueFacts issue={masked} score={score} colors={colors} /> : null}
        <h1 tabIndex={-1} className="m-0 text-2xl font-bold tracking-tight text-balance outline-none">
          {full.title}
        </h1>
        {lesson ? <LessonLine lesson={lesson} /> : null}
        <IssueHints hints={masked?.hints ?? []} extra={extra} />
        {full.agreementToSign ? (
          <p className="m-0 text-xs text-muted-foreground">
            The project asks you to sign an agreement before it merges.
          </p>
        ) : null}
        <IssueScoreLines score={score} />
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-3 border-t pt-4">
          <Button
            asChild
            variant={plain ? 'outline' : 'default'}
            className={
              read
                ? 'max-sm:min-h-11 max-sm:w-full'
                : quiet
                  ? 'h-10 px-4 max-sm:min-h-11'
                  : 'h-11 px-6 font-semibold max-sm:w-full'
            }
          >
            <a
              href={full.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => readThen(onRead)}
              data-read-issue=""
            >
              {read ? 'Open it again' : 'Read the issue on GitHub'}
              <ArrowUpRight aria-hidden="true" />
              {plain ? null : <EnterKey />}
              <span className="sr-only"> (opens GitHub in a new tab)</span>
            </a>
          </Button>
          <span className="text-sm text-muted-foreground sm:flex-[1_1_280px]" data-read-line="">
            {readLine ??
              (read
                ? 'Back from GitHub? Start the fix below.'
                : 'Opens in a new tab: what is broken, and what the maintainers said. This page waits here.')}
          </span>
        </div>
      </div>
    </section>
  );
}
