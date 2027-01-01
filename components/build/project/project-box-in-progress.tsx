import type { ReactNode } from 'react';

import { Box, movedAsideOf, Quiet, TextLink } from './project-box-parts';
import { ProjectContinue } from './project-continue';
import { ProjectSquares } from './project-squares';
import type { BuildMine } from '@/lib/build/build-mine';
import type { BuildProjectPageFieldsFragment } from '@/lib/build/graphql/projects.generated';
import { buildStepPath } from '@/lib/build/paths';
import { squaresOf, stepMarksOf } from '@/lib/build/project';

/** A build on a step of the base. */
export function InProgressBox({
  project,
  build,
  connected,
  zone,
  tail,
}: {
  project: BuildProjectPageFieldsFragment;
  build: BuildMine;
  /** Whether an agent of theirs is connected to Build. */
  connected: boolean;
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
      <ProjectContinue slug={project.slug} connected={connected} />
      <Quiet>Say this in your agent, in any chat, on any machine. It picks up at step {step.number}.</Quiet>
    </Box>
  );
}
