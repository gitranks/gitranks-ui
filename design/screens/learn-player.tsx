import type { ReactNode } from 'react';

import type { Screen } from '../registry';
import { CHECK_CARD_STATE } from './learn-player-check';
import { answerOf, checkRun, endRun, reviewRun } from './learn-player-parts';
import { REVIEW_ANSWERED_STATE, REVIEW_CARD_STATE } from './learn-player-review';
import { VisualBlock } from '@/components/course-kit/blocks/visual-block';
import { type PlayerCrumb, PlayerRunEnd, PlayerStrip } from '@/components/course-kit/player/player-strip';
import { AnswerPart } from '@/components/course-kit/question/answer-part';
import { QuestionPart } from '@/components/course-kit/question/question-part';
import { ExampleBlock } from '@/components/learn/blocks/example-block';
import { lessonPlace } from '@/components/learn/player/places';
import { pickLineQuestion } from '@/lib/course-kit/__fixtures__/learn-question';
import { runWordsOf, squaresOf } from '@/lib/course-kit/player';
import {
  compareVisual,
  diagramVisual,
  hasDuplicateCodes,
  nestedLoopCodes,
  tableVisual,
} from '@/lib/learn/__fixtures__/player';

const LEARN: PlayerCrumb = { label: 'Learn', href: '/learn' };
const COURSE: PlayerCrumb = { label: 'Algorithms' };

/** One strip with the words above it that say which place it is. */
function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <span className="px-4 text-sm font-semibold">{label}</span>
      <div className="border-t">{children}</div>
    </section>
  );
}

/** The player's parts the pages share: the strip of each place, the card with highlighted code, and the blocks. */
export const LEARN_PLAYER_SCREEN: Screen = {
  id: 'learn-player',
  title: 'The player: its strip, code and visuals',
  area: 'learn',
  route: '/learn/review',
  sources: [
    'components/course-kit/player/player-strip.tsx',
    'components/learn/player/places.ts',
    'components/course-kit/player/use-player.ts',
    'components/learn/review/review-parts.tsx',
    'components/learn/check/check-parts.tsx',
    'lib/learn/check.ts',
    'lib/learn/review.ts',
    'components/learn/blocks/example-block.tsx',
    'components/course-kit/blocks/code-lines.tsx',
    'components/course-kit/blocks/visual-block.tsx',
    'lib/course-kit/player.ts',
    'lib/course-kit/highlight.ts',
    'lib/course-kit/blocks/learn-visual.ts',
  ],
  states: [
    {
      id: 'strips',
      title: 'The strip in each place',
      path: '/learn/review',
      height: 560,
      render: () => (
        <main className="flex flex-col gap-8 py-8">
          <Labelled label="The review, lesson 3 of 6">
            <PlayerStrip
              crumbs={[LEARN, { label: 'Review' }]}
              end={<PlayerRunEnd squares={squaresOf(reviewRun)} words={runWordsOf('Lesson', reviewRun)} />}
            />
          </Labelled>
          <Labelled label="The review, opened from a course">
            <PlayerStrip
              crumbs={[LEARN, COURSE, { label: 'Review' }]}
              end={<PlayerRunEnd squares={squaresOf(reviewRun)} words={runWordsOf('Lesson', reviewRun)} />}
            />
          </Labelled>
          <Labelled label="The review, at its end">
            <PlayerStrip
              crumbs={[LEARN, { label: 'Review' }]}
              end={<PlayerRunEnd squares={squaresOf(endRun)} words={runWordsOf('Lesson', endRun)} />}
            />
          </Labelled>
          <Labelled label="The check, question 4 of 9: no right or wrong in its squares">
            <PlayerStrip
              crumbs={[LEARN, COURSE, { label: 'Check' }]}
              end={<PlayerRunEnd squares={squaresOf(checkRun)} words={runWordsOf('Question', checkRun)} />}
            />
          </Labelled>
          <Labelled label="A lesson, 3 of 9 in its group: no squares">
            <PlayerStrip
              crumbs={[LEARN, COURSE, { label: 'Big-O' }]}
              end={<PlayerRunEnd words={runWordsOf('Lesson', { at: 2, count: 9, results: [] })} />}
            />
          </Labelled>
        </main>
      ),
    },
    REVIEW_CARD_STATE,
    REVIEW_ANSWERED_STATE,
    CHECK_CARD_STATE,
    {
      id: 'blocks',
      title: 'Blocks: the example in three languages, one language, a line to pick, and each visual',
      path: '/learn/lessons/hash-maps',
      height: 2200,
      render: () => (
        <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 pt-8 pb-16">
          <ExampleBlock codes={hasDuplicateCodes} main="python" />
          <ExampleBlock codes={hasDuplicateCodes.slice(2)} />
          <QuestionPart
            question={pickLineQuestion}
            answer={answerOf(pickLineQuestion, [{ type: 'pick', at: 2 }])}
            highlighted={nestedLoopCodes}
          />
          <section className="flex flex-col gap-3">
            <span className="text-sm font-semibold">The lesson’s own question, under the lesson</span>
            <AnswerPart
              question={pickLineQuestion}
              answer={answerOf(pickLineQuestion, [{ type: 'pick', at: 2 }])}
              place={lessonPlace('Next: Big-O of two loops')}
              hints
            />
          </section>
          <VisualBlock visual={tableVisual} id="visual-table" />
          <VisualBlock visual={diagramVisual} id="visual-diagram" />
          <VisualBlock visual={compareVisual} id="visual-compare" />
        </main>
      ),
    },
  ],
};
