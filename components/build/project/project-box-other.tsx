import { Quiet, TextLink } from './project-box-parts';
import { ProjectContinue } from './project-continue';
import type { BuildMine } from '@/lib/build/build-mine';
import type { BuildProjectPageFieldsFragment } from '@/lib/build/graphql/projects.generated';
import { buildTestPath } from '@/lib/build/paths';
import { otherBuildLineOf } from '@/lib/build/project';

/**
 * The person's other build of the project, last in the box: where it stands, with a way to its test when one waits,
 * and the sentence to go on with it when it is the one not finished.
 */
export function OtherBuild({
  project,
  build,
  other,
  connected,
  zone,
}: {
  project: BuildProjectPageFieldsFragment;
  build: BuildMine;
  other: BuildMine;
  /** Whether an agent of theirs is connected to Build. */
  connected: boolean;
  zone?: string;
}) {
  const line = otherBuildLineOf(other, zone);
  const test =
    other.state.kind === 'test_left'
      ? { href: buildTestPath(project.slug, 'end', other.language), label: 'Take its test' }
      : other.state.kind === 'built' && other.state.gold.kind === 'open'
        ? { href: buildTestPath(project.slug, 'gold', other.language), label: 'Take its gold test' }
        : null;
  // Only where the box above says no sentence of its own, so the page never says it twice.
  const boxSays = build.state.kind === 'in_progress' || (build.state.kind === 'built' && Boolean(build.partStep));
  const goOn = other.state.kind === 'in_progress' && !boxSays;
  return (
    <div data-project-other-build className="flex flex-col gap-2 border-t pt-3">
      <p data-project-other-line className="m-0 text-sm text-muted-foreground">
        {line}
        {test && (
          <>
            {' '}
            <TextLink href={test.href}>{test.label}</TextLink>
          </>
        )}
      </p>
      {goOn && (
        <>
          <ProjectContinue slug={project.slug} connected={connected} main={false} />
          <Quiet>Your agent goes on with the build that is not finished.</Quiet>
        </>
      )}
    </div>
  );
}
