import type { Route } from 'next';
import type { ReactNode } from 'react';

import { Actions, Box, Main, movedAsideOf, Quiet, TextLink, Words } from './project-box-parts';
import type { BuildMine } from '@/lib/build/build-mine';
import type { BuildProjectPageFieldsFragment } from '@/lib/build/graphql/projects.generated';
import { languageNameOf, nextPartOf, partHrefOf, partsBuiltOf } from '@/lib/build/project';
import {
  FAILED_TEST_ACTION,
  FAILED_TEST_WORDS,
  goingWordsOf,
  goOnLabelOf,
  rightWordsOf,
  type TestStanding,
} from '@/lib/build/test';

/** The questions of a test, and how long it takes. */
const TEST_QUESTIONS = 10;
const TEST_TIME = 'About 3 minutes';

/** The line under the test's button: the optional parts, which can come first. None when every part is built. */
function KeepBuildingLine({ project, build }: { project: BuildProjectPageFieldsFragment; build: BuildMine }) {
  const part = nextPartOf(project, build);
  const href = part ? partHrefOf(project, part, build) : null;
  if (!part || !href) return null;
  const link = <TextLink href={href}>{part.name}</TextLink>;
  if (build.partStep?.part === part.slug) {
    return (
      <Quiet>
        Or keep building first: you are on step {build.partStep.step.number} of {build.partStep.of} of {link}. The test
        waits for you.
      </Quiet>
    );
  }
  const { built, of } = partsBuiltOf(project, build);
  if (built > 0) {
    return (
      <Quiet>
        Or keep building first. You built {built} of the {of} optional parts; the next is {link}. The test waits for
        you.
      </Quiet>
    );
  }
  return (
    <Quiet>
      Or keep building first: {of === 1 ? 'the optional part is' : `the first of the ${of} optional parts is`} {link}.
      The test waits for you.
    </Quiet>
  );
}

/** Every base step done, the test not taken or not passed yet. */
export function TestLeftBox({
  project,
  build,
  standing,
  testHref,
  zone,
  tail,
}: {
  project: BuildProjectPageFieldsFragment;
  build: BuildMine;
  /** Where the test stands: a run in progress, or a failed try; none for a test not started. */
  standing: TestStanding | null;
  testHref: Route;
  zone?: string;
  tail: ReactNode;
}) {
  if (standing?.kind === 'going') {
    const words = goingWordsOf(standing);
    return (
      <Box
        kind="test_going"
        title={`The test: ${words.where.toLowerCase()}`}
        aside={languageNameOf(build.language)}
        tail={tail}
      >
        <Words>{words.kept}</Words>
        {/* The test's page opens on the question that was left. */}
        <Actions>
          <Main href={testHref}>{goOnLabelOf('end')}</Main>
        </Actions>
      </Box>
    );
  }
  if (standing?.kind === 'failed') {
    return (
      <Box
        kind="test_failed"
        title={`The test: ${rightWordsOf(standing.right, standing.count || TEST_QUESTIONS)}. ${standing.need} are needed`}
        aside={languageNameOf(build.language)}
        tail={tail}
      >
        <Words>{FAILED_TEST_WORDS}</Words>
        {/* The test's page opens on the last result, the answers and its own "Take the test again": one link. */}
        <Actions>
          <Main href={testHref}>{FAILED_TEST_ACTION}</Main>
        </Actions>
      </Box>
    );
  }
  return (
    <Box
      kind="test_left"
      title={`All ${project.base.length} steps are done. One thing is left: the test`}
      aside={movedAsideOf(build, zone)}
      tail={tail}
    >
      <Words>
        {TEST_QUESTIONS} questions about what you built, here on the site, by yourself. The answers show at the end. 7
        right makes this project Built.
      </Words>
      <Actions>
        <Main href={testHref}>Take the test</Main>
        <span className="text-sm text-muted-foreground">{TEST_TIME}</span>
      </Actions>
      <KeepBuildingLine project={project} build={build} />
    </Box>
  );
}
