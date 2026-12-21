'use client';

import { type ReactNode, useEffect, useId, useRef } from 'react';

import { AnswerBody } from './answer-body';
import { Status } from './answer-status';
import { KeyLine } from './kbd';
import { QuestionPart } from './question-part';
import type { LearnAnswer } from './use-learn-answer';
import { RichText } from '@/components/course-kit/blocks/rich-text';
import { Kbd } from '@/components/shared/kbd';
import { Button } from '@/components/ui/button';
import { type AnswerPartPlace, keyLineOf } from '@/lib/course-kit/answer-part';
import type { HighlightedCode } from '@/lib/course-kit/code-tokens';
import { type LearnQuestion, QUESTION_TYPE_LABELS } from '@/lib/course-kit/learn-question';
import { useKeyHints } from '@/lib/course-kit/use-key-hints';

/**
 * The answer part: the card that asks one question of any kind and gives its verdict, and the line of keys under it.
 * Every place that asks draws this one card; it holds no state of its own (`useLearnAnswer` does), so the catalogue
 * draws every state from a fixture.
 */
export function AnswerPart({
  question,
  answer,
  place,
  hints: hintsGiven,
  keyLineEnd,
  below,
  pill,
  highlighted,
}: {
  question: LearnQuestion;
  answer: LearnAnswer;
  place: AnswerPartPlace;
  /** Key hints shown or not, for the catalogue; the site's one answer otherwise. */
  hints?: boolean;
  /** What sits at the end of the line of keys (the check's "Stop and see the result"). */
  keyLineEnd?: ReactNode;
  /** What sits in place of the line of keys, when the place has something to say there (a lesson once answered). */
  below?: ReactNode;
  /** The pill's words in place of the kind's ("You answered this" on a lesson opened again). */
  pill?: string;
  /** The question's code as the server highlighted it, for the card that shows the code (`withCode`). */
  highlighted?: readonly HighlightedCode[];
}) {
  const live = useKeyHints();
  const hints = hintsGiven ?? live;
  const titleId = useId();
  const { state } = answer;
  const myth = question.type === 'MYTH_OR_FACT';
  const done = state.phase === 'done';
  const oneShot = myth && place.verdict;
  const label = done || oneShot ? place.labels.done : place.labels.check;
  const enabled = done || (!oneShot && answer.canSend);
  const keyLine = <KeyLine items={keyLineOf(question, state, place, answer.language)} hints={hints} />;
  const mainRef = useRef<HTMLButtonElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const seen = useRef({ done, tries: state.tries });
  const right = state.shown?.right === true;
  // A verdict disables the pick that held the focus, which would fall to the page. It lands where the person goes on
  // instead; a focus kept elsewhere is left alone. Right and done: the main button (Next). Wrong with picks left: the
  // first one that can still be picked, so the arrow keys keep working and the status reads the reason once. Wrong and
  // done: the status saying why, so moving the focus does not cut the reason off.
  useEffect(() => {
    const graded = (done && !seen.current.done) || state.tries > seen.current.tries;
    seen.current = { done, tries: state.tries };
    if (!graded || !place.verdict) return;
    const active = document.activeElement as (HTMLElement & { disabled?: boolean }) | null;
    if (active && active !== document.body && !active.disabled) return;
    if (done) return (right ? mainRef.current : statusRef.current)?.focus();
    const pickable =
      sectionRef.current?.querySelector<HTMLElement>('[data-option] input:not(:disabled)') ??
      document.querySelector<HTMLElement>('[data-question-code="line"] [data-line]:not(:disabled)');
    (pickable ?? statusRef.current)?.focus();
  }, [done, right, state.tries, place.verdict]);

  return (
    <>
      <section
        ref={sectionRef}
        className="flex flex-col gap-3.5 rounded-xl border-2 border-primary bg-card p-4.5"
        aria-labelledby={titleId}
        data-answer-part={question.type}
        data-answer-phase={state.phase}
      >
        <div className="flex flex-col gap-1">
          <span className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Question</span>
            <span className="rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap text-muted-foreground">
              {pill ?? QUESTION_TYPE_LABELS[question.type]}
            </span>
          </span>
          <h2 id={titleId} className="m-0 text-base font-semibold text-balance">
            {myth ? 'Myth or fact?' : <RichText text={question.prompt} />}
          </h2>
        </div>
        {place.withCode ? (
          <QuestionPart question={question} answer={answer} withExample highlighted={highlighted} />
        ) : null}
        <AnswerBody question={question} answer={answer} place={place} hints={hints} titleId={titleId} />
        <Status question={question} state={state} place={place} statusRef={statusRef} />
        <Button
          type="button"
          size="lg"
          // Not `disabled`: a disabled button drops the focus of whoever pressed it to the page.
          aria-disabled={!enabled || undefined}
          className="w-full font-semibold max-sm:min-h-11 aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:bg-primary"
          aria-busy={state.phase === 'sending' || undefined}
          onClick={answer.main}
          // A held Enter that checked the answer must not press Next, which took the focus, before the verdict is read.
          onKeyDown={(event) => {
            if (event.key === 'Enter' && event.repeat) event.preventDefault();
          }}
          ref={mainRef}
          data-answer-main=""
        >
          {/* A long "Next: <title>" ends in an ellipsis inside the button; the key stays whole beside it. */}
          <span className="min-w-0 truncate" data-answer-label="">
            {label}
          </span>
          {hints ? (
            <Kbd onPrimary className="shrink-0">
              ⏎
            </Kbd>
          ) : null}
        </Button>
      </section>
      {below !== undefined ? (
        below
      ) : keyLineEnd ? (
        <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-2">
          {keyLine}
          {keyLineEnd}
        </div>
      ) : (
        keyLine
      )}
    </>
  );
}
