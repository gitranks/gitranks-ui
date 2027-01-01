import { BuiltBox } from './project-box-built';
import { InProgressBox } from './project-box-in-progress';
import { OtherBuild } from './project-box-other';
import { StartBox } from './project-box-start';
import { TestLeftBox } from './project-box-test';
import type { BuildProjectPageFieldsFragment } from '@/lib/build/graphql/projects.generated';
import { buildTestPath } from '@/lib/build/paths';
import { boxTestOf, type ProjectSide } from '@/lib/build/project';

/*
 * The box "what to do now", under a project's name. One frame in every state: a title, a few words, the action, one
 * quiet line. Someone who is signed out, or whose agent never connected, gets one main button, "Connect your agent".
 * Someone whose agent is connected gets the sentence to say. A build shows where it stands, and the way to connect an
 * agent when none is; a test that waits is the main button. A person with two builds of the project sees the one touched last, and the other in one line.
 */

/**
 * The box "what to do now", for whoever reads the page. `login`: the signed-in person's, which a built project's Share
 * and Put it on GitHub name.
 */
export function ProjectBox({
  project,
  side,
  login = null,
}: {
  project: BuildProjectPageFieldsFragment;
  side: ProjectSide;
  login?: string | null;
}) {
  const builds = side.kind === 'person' ? side.mine.builds : [];
  const connected = side.kind === 'person' && side.mine.agentConnected;
  const build = builds[0];
  if (!build) return <StartBox project={project} side={side} />;
  const zone = side.kind === 'person' ? side.zone : undefined;
  const standing = boxTestOf(side);
  const other = builds[1] ?? null;
  const tail = other ? (
    <OtherBuild project={project} build={build} other={other} connected={connected} zone={zone} />
  ) : null;
  // With two builds the test's address names this one's language, so the test is this build's.
  const language = other ? build.language : null;
  if (build.state.kind === 'in_progress') {
    return <InProgressBox project={project} build={build} connected={connected} zone={zone} tail={tail} />;
  }
  if (build.state.kind === 'test_left') {
    return (
      <TestLeftBox
        project={project}
        build={build}
        standing={standing}
        testHref={buildTestPath(project.slug, 'end', language)}
        zone={zone}
        tail={tail}
      />
    );
  }
  return (
    <BuiltBox
      project={project}
      build={build}
      connected={connected}
      goldHref={buildTestPath(project.slug, 'gold', language)}
      standing={standing}
      zone={zone}
      tail={tail}
      login={login}
    />
  );
}
