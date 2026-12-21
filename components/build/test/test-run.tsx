'use client';

import { useEffect, useRef } from 'react';

import { type BuildTestProject, TestFrame, TestNotice, TestPending, TestQuestion } from './test-parts';
import { PlayerRunEnd } from '@/components/course-kit/player/player-strip';
import { useQuestionRun } from '@/components/course-kit/player/use-question-run';
import { useLearnAnswer } from '@/components/course-kit/question/use-learn-answer';
import { type BuildTestResultShown, type BuildTestRunShown, type BuildTestShown, TEST_NAMES } from '@/lib/build/test';
import { answerBuildTestRun } from '@/lib/build/test-live';
import type { LearnQuestion } from '@/lib/course-kit/learn-question';
import { runWordsOf } from '@/lib/course-kit/player';

/**
 * The run: the questions still to answer, one after another, each sent as given and never graded here. There is no
 * way back to an earlier question. The tenth answer brings the result; an answer refused as given already, or a run
 * that ended elsewhere, reads the test again.
 */
export function TestRun({
  project,
  test,
  run,
  notice,
  onResult,
  onReload,
  onRefused,
  onSignedOut,
}: {
  project: BuildTestProject;
  test: BuildTestShown;
  run: BuildTestRunShown;
  /** One line above the question, when the run on the page before ran out. */
  notice: string | null;
  onResult: (result: BuildTestResultShown) => void;
  onReload: () => void;
  onRefused: (run: string) => void;
  onSignedOut: () => void;
}) {
  const count = run.questions.length;
  const answered = Math.min(run.answered, count);
  const { player, at, cardRef } = useQuestionRun(count, answered);
  const question: LearnQuestion | undefined = run.questions[at];
  const resulted = useRef(false);

  // Past the last question with no result in hand: the test is read again, once.
  const ending = useRef(false);
  useEffect(() => {
    if (ending.current || resulted.current) return;
    if (player.over || !question) {
      ending.current = true;
      onReload();
    }
  }, [player.over, question, onReload]);

  const end = <PlayerRunEnd squares={player.squares} words={runWordsOf('Question', player.run)} />;
  if (player.over || !question) {
    return (
      <TestFrame project={project} kind={test.kind} layout="question" end={end}>
        <TestPending />
      </TestFrame>
    );
  }
  return (
    <TestFrame project={project} kind={test.kind} layout="question" end={end}>
      {notice ? <TestNotice text={notice} /> : null}
      <h1 className="sr-only">
        {TEST_NAMES[test.kind]} of {project.name}
      </h1>
      <section
        ref={cardRef}
        tabIndex={-1}
        className="flex flex-col gap-4 outline-none"
        aria-label={`Question ${at + 1} of ${count}`}
      >
        <RunQuestion
          key={question.id}
          project={project}
          test={test}
          run={run}
          question={question}
          count={count}
          last={at === count - 1}
          onAnswered={() => player.record('answered')}
          onNext={player.next}
          onResult={(result) => {
            resulted.current = true;
            onResult(result);
          }}
          onConflict={() => onRefused(run.run)}
          onSignedOut={onSignedOut}
        />
      </section>
    </TestFrame>
  );
}

/** One question: its pick is sent as the option's place in the run's order, or null for "I don't know". */
function RunQuestion({
  project,
  test,
  run,
  question,
  count,
  last,
  onAnswered,
  onNext,
  onResult,
  onConflict,
  onSignedOut,
}: {
  project: BuildTestProject;
  test: BuildTestShown;
  run: BuildTestRunShown;
  question: LearnQuestion;
  count: number;
  last: boolean;
  onAnswered: () => void;
  onNext: () => void;
  onResult: (result: BuildTestResultShown) => void;
  onConflict: () => void;
  onSignedOut: () => void;
}) {
  const answer = useLearnAnswer({
    question,
    language: test.language,
    extra: true,
    verdict: false,
    send: async ({ picked, extra }) => {
      // A test asks pick one and predict the output only: one option, by its place.
      if (!extra && typeof picked !== 'number') return null;
      const sent = await answerBuildTestRun(run.run, question.id, extra ? null : (picked as number));
      if (!sent.ok) {
        // Answered in another window, or a run that ended or expired: what stands is read again.
        if (sent.error === 'CONFLICT' || sent.error === 'NOT_FOUND') onConflict();
        // The session ended: the way back in, which returns to the test and its run.
        if (sent.error === 'SIGNED_OUT') onSignedOut();
        return null;
      }
      onAnswered();
      if (sent.data.result) onResult(sent.data.result);
      return { right: false };
    },
    onDone: onNext,
  });
  return (
    <TestQuestion
      test={test}
      question={question}
      answer={answer}
      count={count}
      last={last}
      highlighted={run.highlighted?.[question.id]}
      project={project}
    />
  );
}
