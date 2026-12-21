'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { CheckFrame, CheckMessage, CheckPending, CheckQuestionCard } from './check-parts';
import { PlayerRunEnd } from '@/components/course-kit/player/player-strip';
import { useQuestionRun } from '@/components/course-kit/player/use-question-run';
import { type LearnAnswer, useLearnAnswer } from '@/components/course-kit/question/use-learn-answer';
import { Button } from '@/components/ui/button';
import { runWordsOf } from '@/lib/course-kit/player';
import type { CheckQuestionShown, CheckSide } from '@/lib/learn/check';
import { answerLearnCheckAction, stopLearnCheckAction } from '@/lib/learn/check.actions';
import type { LearnCheckFieldsFragment } from '@/lib/learn/graphql/check.generated';
import type { LearnLessonLinkFieldsFragment } from '@/lib/learn/graphql/lesson-page.generated';
import { useExampleLanguage } from '@/lib/learn/use-example-language';

/**
 * The run: the questions still to answer, one after another, each sent as given and never graded here. The last one,
 * or "Stop and see the result", ends the run; the result is then read. An answer refused as given already, or a run
 * that ended elsewhere, reads the run again.
 */
export function CheckRun({
  course,
  check,
  onResult,
  onReload,
  onWithdrawn,
}: {
  course: LearnLessonLinkFieldsFragment;
  check: CheckSide;
  onResult: (check: Pick<LearnCheckFieldsFragment, 'id' | 'result'>) => void;
  onReload: () => void;
  onWithdrawn: () => void;
}) {
  const count = check.questions.length;
  const left = useMemo(() => check.questions.filter((asked) => !asked.answered), [check.questions]);
  const answered = count - left.length;
  const { player, at, cardRef } = useQuestionRun(count, answered);
  const [stopping, setStopping] = useState(false);
  const [stopFailed, setStopFailed] = useState(false);
  const asked: CheckQuestionShown | undefined = left[at - answered];

  // Nothing left to ask when the run was read: it is ended here, never read again by itself.
  const nothingLeft = left.length === 0;
  // Once "Stop and see the result" is pressed, an answer refused on its way changes nothing: the result is coming.
  const stopped = useRef(false);
  const stop = useCallback(async () => {
    stopped.current = true;
    setStopping(true);
    setStopFailed(false);
    const ended = await stopLearnCheckAction(course.slug);
    if (ended.ok && ended.data?.result) return onResult(ended.data);
    // The course stopped offering its check: trying again cannot help.
    if (!ended.ok && ended.error === 'NOT_FOUND') return onWithdrawn();
    // Ended already (the last answer, or another window): what stands is read again.
    if (!ended.ok && ended.error === 'CONFLICT' && !nothingLeft) return onReload();
    stopped.current = false;
    setStopping(false);
    setStopFailed(true);
  }, [course.slug, nothingLeft, onResult, onReload, onWithdrawn]);
  const conflict = useCallback(() => {
    if (!stopped.current) onReload();
  }, [onReload]);

  // Past the last question the run ended: its result is read. A run with nothing left to ask that has not ended is
  // ended here, once.
  const ending = useRef(false);
  useEffect(() => {
    if (ending.current) return;
    if (nothingLeft) {
      ending.current = true;
      void stop();
    } else if (player.over || !asked) {
      ending.current = true;
      onReload();
    }
  }, [nothingLeft, player.over, asked, onReload, stop]);

  const end = <PlayerRunEnd squares={player.squares} words={runWordsOf('Question', player.run)} />;
  if (player.over || !asked) {
    return (
      <CheckFrame course={course} mode="check" end={end}>
        {stopFailed ? (
          <CheckMessage
            state="failed"
            title="Your result did not load"
            text="Your answers are kept; we could not read the result just now. Try again in a minute."
          >
            <Button type="button" size="lg" className="min-h-11 font-semibold" onClick={onReload}>
              Try again
            </Button>
          </CheckMessage>
        ) : (
          <CheckPending />
        )}
      </CheckFrame>
    );
  }
  return (
    <CheckFrame course={course} mode="check" end={end}>
      <h1 className="sr-only">The check of {course.title}</h1>
      <section
        ref={cardRef}
        tabIndex={-1}
        className="flex flex-col gap-4 outline-none"
        aria-label={`Question ${at + 1} of ${count}`}
      >
        <CheckQuestion
          // A question's id is only its lesson's own (every check question is `c1`): the group names the question, so
          // each one starts with a fresh answer.
          key={asked.group.slug}
          course={course.slug}
          asked={asked}
          last={at === count - 1}
          stopping={stopping}
          onStop={stop}
          onConflict={conflict}
          onWithdrawn={onWithdrawn}
          onAnswered={() => player.record('answered')}
          onNext={player.next}
        />
        {stopFailed ? (
          <p className="m-0 text-sm text-warning-soft-foreground" role="alert" data-check-stop-failed="">
            <b className="font-semibold">The result did not load.</b> Your answers are kept. Try again.
          </p>
        ) : null}
      </section>
    </CheckFrame>
  );
}

/** The answer while the run is being stopped: nothing picks, and nothing is sent. */
function frozenOf(answer: LearnAnswer): LearnAnswer {
  const none = () => {};
  return { ...answer, canSend: false, pick: none, extra: none, myth: none, move: none, step: none, main: none };
}

/**
 * One question: its answer is sent as the person's, and the run goes on with no verdict. While the run is being
 * stopped, the question takes no keys and no presses.
 */
function CheckQuestion({
  course,
  asked,
  last,
  stopping,
  onStop,
  onConflict,
  onWithdrawn,
  onAnswered,
  onNext,
}: {
  course: string;
  asked: CheckQuestionShown;
  last: boolean;
  stopping: boolean;
  onStop: () => void;
  onConflict: () => void;
  onWithdrawn: () => void;
  onAnswered: () => void;
  onNext: () => void;
}) {
  const [language] = useExampleLanguage(asked.question.codes.map((code) => code.language));
  const answer = useLearnAnswer({
    question: asked.question,
    language,
    extra: true,
    verdict: false,
    keys: !stopping,
    send: async ({ picked, extra, language: sentIn }) => {
      const sent = await answerLearnCheckAction({
        course,
        group: asked.group.slug,
        picked,
        dontKnow: extra,
        language: sentIn,
      });
      if (!sent.ok) {
        // Answered in another window, or a run that ended: what stands is read again.
        if (sent.error === 'CONFLICT') onConflict();
        // The course stopped offering its check: trying again cannot help.
        if (sent.error === 'NOT_FOUND') onWithdrawn();
        return null;
      }
      if (sent.data !== true) return null;
      onAnswered();
      return { right: false };
    },
    onDone: onNext,
  });
  return (
    <CheckQuestionCard
      asked={asked}
      answer={stopping ? frozenOf(answer) : answer}
      last={last}
      stopping={stopping}
      onStop={onStop}
    />
  );
}
