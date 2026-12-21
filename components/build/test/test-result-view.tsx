'use client';

import { useMemo } from 'react';

import { type BuildTestProject, TestResult } from './test-parts';
import { useFocusOnShow } from './use-focus-on-show';
import type { BuildMine } from '@/lib/build/build-mine';
import { buildTestPath } from '@/lib/build/paths';
import {
  answerGroupsOf,
  type BuildTestResultShown,
  type BuildTestShown,
  scoreTextOf,
  scoreTitleOf,
  testBoxOf,
} from '@/lib/build/test';

/** The result: the score, what comes now, and the answers, with the person's build when it could be read. */
export function ResultView({
  project,
  test,
  result,
  build,
  zone,
  starting,
  startFailed,
  onAgain,
}: {
  project: BuildTestProject;
  test: BuildTestShown;
  result: BuildTestResultShown;
  build: BuildMine | null;
  zone: string | undefined;
  starting: boolean;
  startFailed: boolean;
  onAgain: () => void;
}) {
  const titleRef = useFocusOnShow<HTMLHeadingElement>(true);
  const groups = useMemo(() => answerGroupsOf(result, test.language), [result, test.language]);
  const box = testBoxOf(test, result, build, new Date(), zone);
  return (
    <TestResult
      title={scoreTitleOf(test, result)}
      passed={result.passed}
      text={scoreTextOf(test, result, project)}
      box={box}
      project={project}
      goldHref={buildTestPath(project.slug, 'gold', test.language)}
      wrong={groups.wrong}
      right={groups.right}
      titleRef={titleRef}
      starting={starting}
      startFailed={startFailed}
      onAgain={onAgain}
    />
  );
}
