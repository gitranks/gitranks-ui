import type { ReactNode } from 'react';

/**
 * A question and its answer. An answer that is plain text is also what the structured data says; one with more in it
 * (a link after the text) names its text in `answerText`.
 */
export type QuestionItem = { question: string } & (
  | { answer: string; answerText?: string }
  | { answer: ReactNode; answerText: string }
);
