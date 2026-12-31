import { Check } from 'lucide-react';
import type { Route } from 'next';
import type { ReactNode } from 'react';

import { Actions, Box, Chip, Main, Quiet, Words } from './project-box-parts';
import { ProjectContinue } from './project-continue';
import { ProjectShareActions } from './project-share';
import { ProjectSquares } from './project-squares';
import type { BuildMine } from '@/lib/build/build-mine';
import type { BuildProjectPageFieldsFragment } from '@/lib/build/graphql/projects.generated';
import {
  dayOf,
  dayYearOf,
  goldWordsOf,
  languageNameOf,
  partNameOf,
  partsBuiltOf,
  squaresOf,
  stepMarksOf,
} from '@/lib/build/project';
import { goingWordsOf, goOnLabelOf, type TestStanding } from '@/lib/build/test';

/**
 * A built project: the date, the marks, and the gold test; or the optional part in progress. Last, Share and Put it
 * on GitHub, once the person's login is known.
 */
export function BuiltBox({
  project,
  build,
  connected,
  goldHref,
  standing,
  zone,
  tail,
  login,
}: {
  project: BuildProjectPageFieldsFragment;
  build: BuildMine;
  /** Whether an agent of theirs is connected to Build. */
  connected: boolean;
  goldHref: Route;
  /** Where the open gold test stands: a run in progress; none for a test not started. */
  standing: TestStanding | null;
  zone?: string;
  tail: ReactNode;
  login: string | null;
}) {
  if (build.state.kind !== 'built') return null;
  const { builtAt, score, gold } = build.state;
  const inPart = build.partStep;
  const part = inPart ? project.partsFull.find((each) => each.slug === inPart.part) : undefined;
  const partName = inPart ? partNameOf(project, inPart.part) : null;
  const { built, of } = partsBuiltOf(project, build);
  const chips = [
    gold.kind === 'earned' && (
      <Chip key="repeated" kind="repeated">
        Repeated after a week
      </Chip>
    ),
    build.answeredEveryStep && (
      <Chip key="answered" kind="answered">
        Answered every step
      </Chip>
    ),
    !part && built > 0 && (
      <Chip key="parts" kind="parts">
        {of === 1 ? 'The optional part is built' : `${built} of ${of} optional parts built`}
      </Chip>
    ),
  ].filter(Boolean);
  const title = (
    <span className="inline-flex items-center gap-1.5">
      <span className="text-positive">
        <Check aria-hidden="true" className="size-4" />
      </span>
      Built on {dayYearOf(builtAt, zone)}
      {gold.kind === 'earned' ? `, repeated on ${dayOf(gold.at, zone)}` : ''}
    </span>
  );
  const language = languageNameOf(build.language);
  // A gold test left in the middle says where the person was, and its button goes on with it.
  const going = gold.kind === 'open' && standing?.kind === 'going' ? goingWordsOf(standing) : null;
  const goldWords = going
    ? `The gold test: ${going.where.toLowerCase()}. ${going.kept}`
    : goldWordsOf(gold, builtAt, zone);
  const goldLabel = going ? goOnLabelOf('gold') : 'Take the gold test';
  return (
    <Box
      kind="built"
      title={title}
      aside={part && partName ? `${language} · now in an optional part` : `${language} · ${score} of 10 in the test`}
      tail={tail}
    >
      {chips.length > 0 && <div className="flex flex-wrap items-center gap-2">{chips}</div>}
      {inPart && part && partName ? (
        <>
          {/* A test that waits is the main button: the part's place and its sentence come under it. */}
          {gold.kind === 'open' && (
            <>
              {goldWords && <Words>{goldWords}</Words>}
              <Actions>
                <Main href={goldHref} size="default">
                  {goldLabel}
                </Main>
              </Actions>
            </>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="text-sm font-medium">
              {partName}: step {inPart.step.number} of {inPart.of}
            </span>
            <ProjectSquares squares={squaresOf(part.steps, stepMarksOf(build))} />
          </div>
          <ProjectContinue slug={project.slug} connected={connected} main={gold.kind !== 'open'} />
          {gold.kind === 'open' ? (
            <Quiet>Or keep building first: say this in your agent to go on with the part. The gold test waits.</Quiet>
          ) : (
            gold.kind === 'opens_on' && <Quiet>The gold test opens on {dayOf(gold.date, zone)}.</Quiet>
          )}
        </>
      ) : (
        <>
          {goldWords && <Words>{goldWords}</Words>}
          {gold.kind === 'open' && (
            <Actions>
              <Main href={goldHref} size="default">
                {goldLabel}
              </Main>
            </Actions>
          )}
        </>
      )}
      {login && <ProjectShareActions project={project} login={login} />}
    </Box>
  );
}
