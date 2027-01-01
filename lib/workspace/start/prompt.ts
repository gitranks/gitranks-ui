/**
 * The one prompt the Start page gives the agent, and the only place its phrase is written: the issue's address and "with
 * GitRanks", so the agent claims it.
 */
export const startPromptOf = (issueUrl: string): string => `Fix ${issueUrl} with GitRanks`;

/**
 * The line over the prompt on an issue held in full, which names that issue: "It names this issue: Claude Code takes it
 * and starts the fix."
 */
export const issuePromptLineOf = (agent: string): string =>
  `It names this issue: ${agent} takes it and starts the fix.`;
