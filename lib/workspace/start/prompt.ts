import type { StartMode } from './start-page.types';

/**
 * The one prompt the Start page gives the agent, and the only place its two phrases are written: the issue's address
 * and "with GitRanks", so the agent claims it; "GitRanks Learn and teach me" in lesson mode, so it claims it as a lesson.
 */
export const startPromptOf = (issueUrl: string, mode: StartMode): string =>
  mode === 'lesson' ? `Fix ${issueUrl} with GitRanks Learn and teach me` : `Fix ${issueUrl} with GitRanks`;

/**
 * The line over the prompt on an issue held in full, which names that issue: "It names this issue: Claude Code claims it
 * and starts the fix." The walkthrough's way says so.
 */
export function issuePromptLineOf(agent: string, mode: StartMode): string {
  const work = mode === 'lesson' ? 'starts the fix and its walkthrough' : 'starts the fix';
  return `It names this issue: ${agent} claims it and ${work}.`;
}
