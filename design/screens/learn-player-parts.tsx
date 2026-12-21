import type { ReactNode } from 'react';

import type { LearnAnswer } from '@/components/workspace/question/use-learn-answer';
import { answerAfter } from '@/lib/workspace/__fixtures__/learn-question';
import { canSendOf, type LearnAnswerAction } from '@/lib/workspace/learn-answer';
import type { LearnQuestion } from '@/lib/workspace/learn-question';
import type { PlayerRun } from '@/lib/workspace/player';

export const noop = () => {};

/** An answer that stands still in a state, as the engine would have moved it there. */
export function answerOf(question: LearnQuestion, actions: LearnAnswerAction[]): LearnAnswer {
  const state = answerAfter(question, actions);
  return {
    state,
    language: 'python',
    canSend: canSendOf(question, state),
    pick: noop,
    extra: noop,
    myth: noop,
    move: noop,
    step: noop,
    main: noop,
  };
}

export const reviewRun: PlayerRun = { at: 2, count: 6, results: ['right', 'wrong'] };
export const checkRun: PlayerRun = { at: 3, count: 9, results: ['answered', 'answered', 'answered'] };
export const endRun: PlayerRun = { at: 6, count: 6, results: ['right', 'wrong', 'right', 'right', 'wrong', 'right'] };

/** One state on a board: its name, then the page as its route draws it, cut at `height`. */
export function Frame({ title, height, children }: { title: string; height: number; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="m-0 text-sm font-semibold text-foreground">{title}</h2>
      <div className="overflow-hidden rounded-xl border bg-background" style={{ height }}>
        {children}
      </div>
    </section>
  );
}
