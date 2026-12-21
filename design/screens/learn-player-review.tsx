import type { ReactNode } from 'react';

import type { ScreenState } from '../registry';
import { answerOf, endRun, Frame, noop, reviewRun } from './learn-player-parts';
import { PlayerRunEnd } from '@/components/course-kit/player/player-strip';
import {
  ReviewCard,
  ReviewEmpty,
  ReviewEnd,
  ReviewFailed,
  ReviewFrame,
  ReviewPending,
  ReviewVisitor,
} from '@/components/learn/review/review-parts';
import { type PlayerRun, runWordsOf, squaresOf } from '@/lib/course-kit/player';
import { reviewQuestion, reviewQuestionKeyed } from '@/lib/learn/__fixtures__/player';
import {
  algorithms,
  reviewDone,
  reviewDoneTen,
  reviewItem,
  reviewNext,
  reviewReply,
  reviewSideEmpty,
} from '@/lib/learn/__fixtures__/review';
import type { LearnLessonLinkFieldsFragment } from '@/lib/learn/graphql/lesson-page.generated';
import type { LearnReviewChange } from '@/types/generated/graphql';

/** The review's page under its strip, at a point of its run (no squares before the set is read). */
function Review({
  course,
  run,
  children,
}: {
  course: LearnLessonLinkFieldsFragment | null;
  run?: PlayerRun;
  children: ReactNode;
}) {
  return (
    <ReviewFrame
      course={course}
      end={run ? <PlayerRunEnd squares={squaresOf(run)} words={runWordsOf('Lesson', run)} /> : undefined}
    >
      {children}
    </ReviewFrame>
  );
}

/** A fixed day, so the board's "in 2 days" never moves. */
const NOW = new Date(2026, 10, 23, 9);

const tenRun: PlayerRun = {
  at: 10,
  count: 10,
  results: Array.from({ length: 10 }, (_, at) => (at % 4 === 1 ? 'wrong' : 'right')),
};

/** The run once a lesson is answered: the third of six, or the last. */
const answeredRunOf = (last: boolean, change: LearnReviewChange): PlayerRun => {
  const result = change === 'BACK_TOMORROW' ? 'wrong' : 'right';
  return last
    ? { at: 5, count: 6, results: [...endRun.results.slice(0, 5), result] }
    : { ...reviewRun, results: [...reviewRun.results, result] };
};

/** The answered card in each outcome page 16 draws. */
const ANSWERED: {
  title: string;
  change: LearnReviewChange;
  forgot: boolean;
  last: boolean;
  course: LearnLessonLinkFieldsFragment | null;
}[] = [
  {
    title: 'Right: Practised now, the lesson named above the card',
    change: 'PRACTISED',
    forgot: false,
    last: false,
    course: null,
  },
  { title: 'Right on a Practised lesson: Mastered now', change: 'MASTERED', forgot: false, last: false, course: null },
  { title: 'A wrong pick: it comes back tomorrow', change: 'BACK_TOMORROW', forgot: false, last: false, course: null },
  {
    title: '“I don’t remember”: it comes back tomorrow',
    change: 'BACK_TOMORROW',
    forgot: true,
    last: false,
    course: null,
  },
  {
    title: 'The last lesson, the review opened from a course: “Finish the review”',
    change: 'PRACTISED',
    forgot: false,
    last: true,
    course: algorithms,
  },
];

export const REVIEW_CARD_STATE: ScreenState = {
  id: 'review-card',
  title: 'The review before an answer, not sent, its end, nothing due (yet), signed out, a session that ended, loading',
  path: '/learn/review',
  height: 6580,
  render: () => (
    <div className="flex flex-col gap-8 p-6">
      <Frame title="A lesson, one picked: its course above the card, not its name" height={980}>
        <Review course={null} run={reviewRun}>
          <ReviewCard
            item={reviewItem('r3')}
            answer={answerOf(reviewQuestion, [{ type: 'pick', at: 1 }])}
            last={false}
            reply={null}
            forgot={false}
            hints
          />
        </Review>
      </Frame>
      <Frame title="An answer that did not reach us: the pick stays, and the card says to try again" height={980}>
        <Review course={null} run={reviewRun}>
          <ReviewCard
            item={reviewItem('r3')}
            answer={answerOf(reviewQuestion, [{ type: 'pick', at: 1 }, { type: 'sending' }, { type: 'failed' }])}
            last={false}
            reply={null}
            forgot={false}
            hints
          />
        </Review>
      </Frame>
      <Frame title="The end: each lesson of the set, what changed for it, and the next lesson" height={720}>
        <Review course={null} run={endRun}>
          <ReviewEnd done={reviewDone} more={0} next={reviewNext} hints onMore={noop} />
        </Review>
      </Frame>
      <Frame title="The end with more due: today’s ten, how many wait, and the way on" height={960}>
        <Review course={null} run={tenRun}>
          <ReviewEnd done={reviewDoneTen} more={14} next={reviewNext} hints onMore={noop} />
        </Review>
      </Frame>
      <Frame title="Nothing due: when the next review is, and the next lesson" height={300}>
        <Review course={null}>
          <ReviewEmpty {...reviewSideEmpty(NOW)} now={NOW} hints />
        </Review>
      </Frame>
      <Frame title="Nothing due yet: the next review opens later today, said in the reader's own clock" height={300}>
        <Review course={null}>
          <ReviewEmpty
            {...reviewSideEmpty(NOW)}
            nextReviewAt={new Date(NOW.getTime() + 5 * 3_600_000).toISOString()}
            now={NOW}
            hints
          />
        </Review>
      </Frame>
      <Frame title="Nothing learned yet: no date, what brings a review, and the way home" height={300}>
        <Review course={null}>
          <ReviewEmpty nextReviewAt={null} nextReviewLessons={0} next={null} now={NOW} hints />
        </Review>
      </Frame>
      <Frame title="Signed out: what the review is for, and the way in" height={300}>
        <Review course={null}>
          <ReviewVisitor onSignIn={noop} />
        </Review>
      </Frame>
      <Frame title="The session ended during a sitting: the answers are saved, sign in and come back here" height={300}>
        <Review course={null}>
          <ReviewVisitor ended onSignIn={noop} />
        </Review>
      </Frame>
      <Frame title="While the set is on its way: the card’s place, of its size" height={480}>
        <Review course={null}>
          <ReviewPending />
        </Review>
      </Frame>
      <Frame title="The set did not come: nothing is lost, and the way to read it again" height={300}>
        <Review course={null}>
          <ReviewFailed onReload={noop} />
        </Review>
      </Frame>
    </div>
  ),
};

export const REVIEW_ANSWERED_STATE: ScreenState = {
  id: 'review-answered',
  title: 'The review’s card answered: Practised now, Mastered now, a wrong pick, “I don’t remember”, the last one',
  path: '/learn/review',
  height: 5260,
  render: () => (
    <div className="flex flex-col gap-8 p-6">
      {ANSWERED.map(({ title, change, forgot, last, course }) => (
        <Frame key={title} title={title} height={1000}>
          <Review course={course} run={answeredRunOf(last, change)}>
            <ReviewCard
              item={reviewItem('r3')}
              answer={answerOf(reviewQuestion, [
                forgot ? { type: 'extra' } : { type: 'pick', at: change === 'BACK_TOMORROW' ? 1 : 0 },
                { type: 'sending' },
                {
                  type: 'answered',
                  right: change !== 'BACK_TOMORROW',
                  key: reviewQuestionKeyed,
                  language: 'python',
                },
              ])}
              last={last}
              reply={reviewReply(change)}
              forgot={forgot}
              hints
            />
          </Review>
        </Frame>
      ))}
    </div>
  ),
};
