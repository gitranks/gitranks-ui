import { AGENT_FIRST_PROMPT } from '@/lib/workspace/mcp-setup';

/** The prompt that asks the person's own agent for an issue: the one prompt everywhere we show one. */
export { AGENT_FIRST_PROMPT };

/** The agent's name in running text: "Claude Code", or "your agent" when its client is not known. */
export const agentInTextOf = (agent: string | null | undefined): string =>
  !agent || agent === 'Your agent' ? 'your agent' : agent;

/** What to ask the agent, as Contribute home's first box says it: "Ask Claude Code for an issue". */
export const askAgentTitleOf = (agent: string | null | undefined): string => `Ask ${agentInTextOf(agent)} for an issue`;

/** The card's title, where the prompt goes: "Paste this into Claude Code". */
export const agentPromptTitleOf = (agent: string | null | undefined): string =>
  `Paste this into ${agentInTextOf(agent)}`;

const DOES = 'shows you a few issues picked for you and starts on the one you choose.';

/** The one line under the title: which agent that is, and what it does with the prompt. */
export function agentPromptLineOf(agent: string | null | undefined): string {
  const name = agentInTextOf(agent);
  return name === 'your agent' ? `The agent you connected ${DOES}` : `${name} is the agent you connected. It ${DOES}`;
}

/** The line over the prompt on an issue held in full: the prompt there names that issue. */
export const ISSUE_PROMPT_LINE = 'It names this issue: your agent claims it and starts the fix.';
