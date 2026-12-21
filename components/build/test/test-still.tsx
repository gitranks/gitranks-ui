'use client';

import { signIn } from 'next-auth/react';

import { BackToProject, type BuildTestProject, TestMessage } from './test-parts';
import { useFocusOnShow } from './use-focus-on-show';
import { Button } from '@/components/ui/button';
import { IDENTITY_PROVIDER } from '@/lib/auth/auth-providers';
import type { BuildMine } from '@/lib/build/build-mine';
import { buildTestPath } from '@/lib/build/paths';
import {
  type BuildTestResultShown,
  type BuildTestRunShown,
  type BuildTestShown,
  closedWordsOf,
  NO_BUILD_WORDS,
  TEST_NAMES,
} from '@/lib/build/test';
import type { BuildLanguage, BuildTestKind } from '@/types/generated/graphql';

/** Where the page stands: not known yet, a visitor, a read or a start that failed, no test now, a run, or a result. */
export type Personal =
  | { kind: 'pending' }
  | { kind: 'visitor' }
  | { kind: 'failed' }
  | { kind: 'no-build' }
  | { kind: 'start-failed' }
  | { kind: 'closed'; test: BuildTestShown; build: BuildMine | null }
  | { kind: 'run'; test: BuildTestShown; run: BuildTestRunShown; sitting: number }
  | { kind: 'result'; test: BuildTestShown; result: BuildTestResultShown; build: BuildMine | null; sitting: number };

/** The pages with no question and no result: signing in, a read or a start that failed, and a test not open now. */
export function Still({
  personal,
  project,
  kind,
  language,
  zone,
  onReload,
}: {
  personal: Exclude<Personal, { kind: 'run' | 'result' | 'pending' }>;
  project: BuildTestProject;
  kind: BuildTestKind;
  language: BuildLanguage | null;
  zone: string | undefined;
  onReload: () => void;
}) {
  const titleRef = useFocusOnShow<HTMLHeadingElement>(true);
  if (personal.kind === 'visitor') {
    return (
      <TestMessage
        state="visitor"
        titleRef={titleRef}
        title={`${TEST_NAMES[kind]} needs an account`}
        text="Sign in with GitHub to take it. It is the test of your own build of this project."
      >
        <Button
          type="button"
          size="lg"
          className="min-h-11 font-semibold sm:min-h-10"
          onClick={() => {
            signIn(IDENTITY_PROVIDER, { redirectTo: buildTestPath(project.slug, kind, language) }).catch(() => {});
          }}
        >
          Sign in with GitHub
        </Button>
      </TestMessage>
    );
  }
  if (personal.kind === 'no-build') {
    return (
      <TestMessage state="no-build" titleRef={titleRef} title={NO_BUILD_WORDS.title} text={NO_BUILD_WORDS.text}>
        <BackToProject project={project} main />
      </TestMessage>
    );
  }
  if (personal.kind === 'closed') {
    const words = closedWordsOf(personal.test, personal.build, zone);
    return (
      <TestMessage state="closed" titleRef={titleRef} title={words.title} text={words.text}>
        <BackToProject project={project} main />
      </TestMessage>
    );
  }
  const started = personal.kind === 'start-failed';
  return (
    <TestMessage
      state={personal.kind}
      titleRef={titleRef}
      title={started ? 'Your test did not start' : 'Your test did not load'}
      text={
        started
          ? 'We could not start it just now. Try again in a minute.'
          : 'We could not read it just now. The test is for your own build of this project, after its last step.'
      }
    >
      <Button type="button" size="lg" className="min-h-11 font-semibold sm:min-h-10" onClick={onReload}>
        Try again
      </Button>
      <BackToProject project={project} />
    </TestMessage>
  );
}
