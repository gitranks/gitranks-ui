'use client';

import type { Ref } from 'react';

import { RichText } from '@/components/workspace/blocks/rich-text';
import { cn } from '@/lib/utils';
import { type AnswerPartPlace, statusOf } from '@/lib/workspace/answer-part';
import type { LearnAnswerState } from '@/lib/workspace/learn-answer';
import type { LearnQuestion } from '@/lib/workspace/learn-question';

/**
 * The status slot: what to do, why a pick is wrong, why the answer is right. It is at least the board's height, so the
 * card does not move between the short texts; a reason longer than that (up to the format's 300 characters) grows it.
 */
export function Status({
  question,
  state,
  place,
  statusRef,
}: {
  question: LearnQuestion;
  state: LearnAnswerState;
  place: AnswerPartPlace;
  statusRef?: Ref<HTMLParagraphElement>;
}) {
  const { tone, lead, text } = statusOf(question.type, state, place);
  return (
    <p
      ref={statusRef}
      // Focused only by the page, after a wrong answer ended the card; never a stop of the Tab key.
      tabIndex={-1}
      role="status"
      className={cn(
        'm-0 min-h-[84px] rounded-lg p-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
        tone === 'neutral' && 'bg-muted/50 text-muted-foreground',
        tone === 'wrong' && 'bg-warning-soft text-warning-soft-foreground',
        tone === 'right' && 'bg-positive/10 text-positive',
      )}
      data-status={tone}
    >
      {lead ? <b className="font-semibold">{lead}</b> : null}
      {lead && text ? ' ' : null}
      {text ? <RichText text={text} /> : null}
    </p>
  );
}
