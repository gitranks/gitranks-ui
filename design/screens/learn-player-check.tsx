import type { ReactNode } from 'react';

import type { ScreenState } from '../registry';
import { answerOf, checkRun, Frame, noop } from './learn-player-parts';
import { PlayerRunEnd } from '@/components/course-kit/player/player-strip';
import {
  CheckFrame,
  CheckMessage,
  type CheckMode,
  CheckPending,
  CheckQuestionCard,
  CheckResultEnd,
  KnownCard,
  KnownList,
  KnownSheet,
} from '@/components/learn/check/check-parts';
import { Button } from '@/components/ui/button';
import { checkQuestion } from '@/lib/course-kit/__fixtures__/learn-question';
import { type PlayerRun, runWordsOf, squaresOf } from '@/lib/course-kit/player';
import {
  checkResult,
  checkResultAll,
  checkResultNone,
  checkResultOf,
  checkRunOf,
  knownSinceMine,
} from '@/lib/learn/__fixtures__/check';
import { algorithmsCourse } from '@/lib/learn/__fixtures__/course';
import {
  checkIntroOf,
  checkTitleOf,
  checkVisitorTextOf,
  handWordsOf,
  type KnownGroup,
  knownCountsOf,
  knownGroupsOfCourse,
  knownGroupsOfResult,
  sheetActionsOf,
  startOf,
  tickedFirstOf,
} from '@/lib/learn/check';
import type { LearnCheckGroupFieldsFragment } from '@/lib/learn/graphql/check.generated';

const CHECK_COURSE = { slug: algorithmsCourse.slug, title: algorithmsCourse.name };

/** The check's question 4: "Stacks and queues". */
const checkAsked = { ...checkRunOf(3).questions[3], question: checkQuestion };

/** The check's page under its strip, at a point of its run. */
function Check({ run, children }: { run: PlayerRun; children: ReactNode }) {
  return (
    <CheckFrame
      course={CHECK_COURSE}
      mode="check"
      end={<PlayerRunEnd squares={squaresOf(run)} words={runWordsOf('Question', run)} />}
    >
      {children}
    </CheckFrame>
  );
}

/** Every lesson but the last of the course, ticked by hand on the board's result. */
const HAND_TICKED = algorithmsCourse.groups.flatMap((group) => group.lessons.map((lesson) => lesson.slug)).slice(0, -1);

/** The sheet's card for a state, with the buttons the live page gives it. */
function SheetCard({ mode, groups, ticked }: { mode: CheckMode; groups: KnownGroup[]; ticked: ReadonlySet<string> }) {
  const counts = knownCountsOf(groups, ticked);
  const start = startOf(groups, ticked);
  const actions = sheetActionsOf(mode, groups, ticked);
  const primary = { label: actions.primary.label, act: noop };
  const secondary = actions.secondary ? { label: actions.secondary.label, act: noop } : null;
  return (
    <KnownCard
      mode={mode}
      counts={counts}
      start={start}
      hand={mode === 'check' ? handWordsOf(groups, ticked) : null}
      primary={primary}
      secondary={secondary}
      hints
    />
  );
}

/** The check's result for a state: our guess, then what the person ticked or unticked, a group opened. */
function Sheet({
  result,
  tick = [],
  untick = [],
  open,
}: {
  result: LearnCheckGroupFieldsFragment[];
  tick?: readonly string[];
  untick?: readonly string[];
  open?: string;
}) {
  const groups = knownGroupsOfResult(result);
  const ticked = new Set([...tickedFirstOf(groups), ...tick].filter((slug) => !untick.includes(slug)));
  return (
    <CheckFrame course={CHECK_COURSE} mode="check" wide end={<CheckResultEnd result={result} />}>
      <KnownSheet
        state="result"
        title={checkTitleOf(groups)}
        intro={checkIntroOf(groups)}
        list={
          <KnownList
            groups={groups}
            ticked={ticked}
            opened={new Set(open ? [open] : tick.length ? [groups[groups.length - 1].slug] : [])}
            onGroup={noop}
            onLesson={noop}
            onOpen={noop}
          />
        }
        card={<SheetCard mode="check" groups={groups} ticked={ticked} />}
      />
    </CheckFrame>
  );
}

/** "What you know": the saved marks, three lessons of a group learned since. */
function Known() {
  const groups = knownGroupsOfCourse(algorithmsCourse, knownSinceMine);
  const ticked = tickedFirstOf(groups);
  return (
    <CheckFrame course={CHECK_COURSE} mode="known" wide>
      <KnownSheet
        state="known"
        title="What you already know in this course"
        intro="Tick the lessons you know without answering them, or untick the ones you want to learn after all. A lesson you learned by answering stays learned."
        list={
          <KnownList
            groups={groups}
            ticked={ticked}
            opened={new Set(['hash-maps-and-sets'])}
            onGroup={noop}
            onLesson={noop}
            onOpen={noop}
          />
        }
        card={<SheetCard mode="known" groups={groups} ticked={ticked} />}
      />
    </CheckFrame>
  );
}

export const CHECK_CARD_STATE: ScreenState = {
  id: 'check-card',
  title: 'The check: a question, “I don’t know”, the result, nothing known, stopped, all known, by hand, What you know',
  path: '/learn/check/algorithms',
  height: 10340,
  render: () => (
    <div className="flex flex-col gap-8 p-6">
      <Frame title="Question 4 of 9: the group above the card, no right or wrong, and the way to stop" height={900}>
        <Check run={checkRun}>
          <CheckQuestionCard asked={checkAsked} answer={answerOf(checkQuestion, [])} last={false} hints onStop={noop} />
        </Check>
      </Frame>
      <Frame title="“I don’t know” picked: a fine answer, and the button goes on" height={900}>
        <Check run={checkRun}>
          <CheckQuestionCard
            asked={checkAsked}
            answer={answerOf(checkQuestion, [{ type: 'extra' }])}
            last={false}
            hints
            onStop={noop}
          />
        </Check>
      </Frame>
      <Frame title="The result: our guess, a group opened and two lessons unticked by hand" height={1240}>
        <Sheet
          result={checkResult}
          untick={['what-happens-when-two-keys-collide', 'when-a-hash-map-is-the-wrong-choice']}
          open="hash-maps-and-sets"
        />
      </Frame>
      <Frame title="Nothing right: nothing is marked, and the person can still tick what they know" height={1000}>
        <Sheet result={checkResultNone} />
      </Frame>
      <Frame title="Stopped before the first answer: the strip says so with no count, nothing is marked" height={1000}>
        <Sheet result={checkResultOf([])} />
      </Frame>
      <Frame title="Every answer right: all lessons marked, no lesson left to start at" height={1000}>
        <Sheet result={checkResultAll} />
      </Frame>
      <Frame title="Ticked by hand: the card says how many, and where the person starts" height={1100}>
        <Sheet result={checkResult} tick={HAND_TICKED} />
      </Frame>
      <Frame title="What you know, opened from the course: learned lessons shown and kept" height={1240}>
        <Known />
      </Frame>
      <Frame title="Signed out (an ended session): what the check does, and the way in" height={320}>
        <CheckFrame course={CHECK_COURSE} mode="check">
          <CheckMessage state="visitor" title="The check needs an account" text={checkVisitorTextOf(algorithmsCourse)}>
            <Button type="button" size="lg" className="min-h-11 font-semibold">
              Sign in with GitHub
            </Button>
          </CheckMessage>
        </CheckFrame>
      </Frame>
      <Frame title="While the run is on its way: the card’s place, of its size" height={480}>
        <CheckFrame course={CHECK_COURSE} mode="check">
          <CheckPending />
        </CheckFrame>
      </Frame>
      <Frame title="The run did not come, and a course whose check is closed just now" height={560}>
        <CheckFrame course={CHECK_COURSE} mode="check">
          <CheckMessage
            state="failed"
            title="Your check did not load"
            text="Your progress is safe; we could not read it just now. Try again in a minute."
          >
            <Button type="button" size="lg" className="min-h-11 font-semibold">
              Try again
            </Button>
          </CheckMessage>
          <CheckMessage
            state="missing"
            title="This course has no check just now"
            text="The check comes back once every group of the course is open again. Its lessons are still open to you."
          >
            <Button type="button" size="lg" className="min-h-11 font-semibold">
              Back to the course
            </Button>
          </CheckMessage>
        </CheckFrame>
      </Frame>
    </div>
  ),
};
