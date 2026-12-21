import { Actions, Box, Main, Quiet, TextLink, Words } from './project-box-parts';
import { ProjectSay } from './project-say';
import type { BuildProjectPageFieldsFragment } from '@/lib/build/graphql/projects.generated';
import { BUILD_ABOUT_PATH, buildStartPath } from '@/lib/build/paths';
import { BUILD_AGENTS, type ProjectSide, startSentenceOf } from '@/lib/build/project';
import { WORKSPACE_PATHS } from '@/lib/workspace/paths';

/**
 * The box for someone with no build: connect an agent first, or say the sentence once one is connected. Before the
 * side is known it is the visitor's box, so a visitor's page is whole from the first paint; a browser with a session
 * keeps the box hidden in its place until the side is read (the page's `reading`).
 */
export function StartBox({ project, side }: { project: BuildProjectPageFieldsFragment; side: ProjectSide }) {
  const title = 'Build it with your own agent';
  const start = startSentenceOf(project);
  if (side.kind === 'person' && side.mine.agentConnected) {
    return (
      <Box kind="say" title={title}>
        <Words>
          Say this in your agent. It asks which language and which folder, checks that the language runs on your
          machine, and starts with step 1.
        </Words>
        <ProjectSay sentence={side.mine.say.trim() || start} />
        <Quiet>
          Using another agent for this? <TextLink href={WORKSPACE_PATHS.agentConnect}>Connect it too</TextLink>
          {' · '}
          <TextLink href={BUILD_ABOUT_PATH}>How Build works</TextLink>
        </Quiet>
      </Box>
    );
  }
  return (
    <Box kind="connect" title={title}>
      <Words>
        {side.kind === 'person'
          ? 'No agent is connected to your GitRanks account yet. Connecting one takes about a minute. Then say this in it:'
          : `You need an agent of your own, connected to GitRanks: ${BUILD_AGENTS}. Connecting takes about a minute. Then say this in it:`}
      </Words>
      <ProjectSay sentence={start} />
      <Actions>
        <Main href={buildStartPath(project.slug)}>Connect your agent</Main>
        <TextLink href={BUILD_ABOUT_PATH}>How Build works</TextLink>
      </Actions>
    </Box>
  );
}
