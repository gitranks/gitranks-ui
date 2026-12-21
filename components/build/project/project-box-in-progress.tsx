import type { ReactNode } from 'react';

import { Box, Quiet, TextLink } from './project-box-parts';
import { ProjectSay } from './project-say';
import { ProjectSquares } from './project-squares';
import { CONTINUE_SENTENCE, startedWords } from '@/lib/build/home';
import { buildStepPath } from '@/lib/build/paths';
import { dayOf, languageNameOf, squaresOf, stepMarksOf } from '@/lib/build/project';
import type { BuildMine, BuildProjectPage } from '@/lib/build/types';

/** "TypeScript · last step 26 Nov": the build's language and when it last moved; "started 26 Nov" with no step passed. */
export const movedAsideOf = (build: BuildMine, zone?: string) =>
  `${languageNameOf(build.language)} · ${build.stepsDone.length ? `last step ${dayOf(build.lastStepAt, zone)}` : startedWords(build.lastStepAt, zone)}`;

/** A build on a step of the base. */
export function InProgressBox({
  project,
  build,
  zone,
  tail,
}: {
  project: BuildProjectPage;
  build: BuildMine;
  zone?: string;
  tail: ReactNode;
}) {
  if (build.state.kind !== 'in_progress') return null;
  const { step, of } = build.state;
  return (
    <Box
      kind="in_progress"
      title={`Your build is on step ${step.number} of ${of}`}
      aside={movedAsideOf(build, zone)}
      tail={tail}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ProjectSquares squares={squaresOf(project.base, stepMarksOf(build))} />
        <span className="text-sm">
          Next: <TextLink href={buildStepPath(project.slug, step.slug)}>{step.title}</TextLink>
        </span>
      </div>
      <ProjectSay sentence={CONTINUE_SENTENCE} />
      <Quiet>Say this in your agent, in any chat, on any machine. It picks up at step {step.number}.</Quiet>
    </Box>
  );
}
