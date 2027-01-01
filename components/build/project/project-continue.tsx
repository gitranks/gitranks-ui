import { Actions, Main, TextLink, Words } from './project-box-parts';
import { ProjectSay } from './project-say';
import { CONTINUE_SENTENCE } from '@/lib/build/home';
import { buildStartPath } from '@/lib/build/paths';
import { NO_AGENT_WORDS } from '@/lib/build/start';

/**
 * The sentence to go on with a build. With no agent connected to Build nothing hears it, so the way to connect one comes
 * with it: the box's main button, or a link where a test that waits is (`main` false).
 */
export function ProjectContinue({
  slug,
  connected,
  main = true,
}: {
  slug: string;
  connected: boolean;
  main?: boolean;
}) {
  if (connected) return <ProjectSay sentence={CONTINUE_SENTENCE} />;
  const href = buildStartPath(slug);
  return (
    <>
      <Words>{NO_AGENT_WORDS}</Words>
      <ProjectSay sentence={CONTINUE_SENTENCE} />
      <Actions>
        {main ? <Main href={href}>Connect your agent</Main> : <TextLink href={href}>Connect your agent</TextLink>}
      </Actions>
    </>
  );
}
