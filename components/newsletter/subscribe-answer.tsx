import type { SubscribeState } from '@/lib/newsletter/newsletter.types';
import { subscribeAnswerOf } from '@/lib/newsletter/newsletter-copy';

const DONE: ReadonlySet<string> = new Set<SubscribeState>(['subscribed', 'confirm_sent']);

/** What became of a press, read out as it appears. */
export const SubscribeAnswer = ({ answer }: { answer: SubscribeState | 'failed' | null }) => (
  <p role="status" className={answer && !DONE.has(answer) ? 'text-sm text-destructive' : 'text-sm'}>
    {answer ? subscribeAnswerOf(answer === 'failed' ? null : answer) : null}
  </p>
);
