import { AGENT_SAY } from './clients';
import type { ContributeConsentWords } from '@/types/generated/graphql';

/**
 * The consent page's words by the request's `words`: an agent that opens the pull request itself (`DIRECT`), one that
 * may still hand its change to the site (`BOTH`), GitRanks Build (`BUILD`). `TODAY`, and a request that does not say,
 * keep the page's own words (`authorize-view.tsx`).
 */
export type AgentAskWords = Exclude<ContributeConsentWords, 'TODAY'>;

/** The words a request asks for; null for today's page. */
export const agentAskWordsOf = (request: { words?: ContributeConsentWords | null }): AgentAskWords | null =>
  request.words && request.words !== 'TODAY' ? request.words : null;

/** What starts GitRanks Build in an agent; Contribute's is `AGENT_SAY`. */
export const BUILD_SAY = 'gitranks build';

const CONTRIBUTE_WILL = ['find open-source issues that fit you', 'follow the pull requests you open for them'];
const BUILD_WILL = ['show you projects to build, one step at a time', 'check each step and remember where you are'];

/** What GitRanks will do once allowed, and what it will not; `BOTH` says nothing of who opens the pull request. */
export function askLinesOf(words: AgentAskWords): { will: readonly string[]; willNot: string | null } {
  switch (words) {
    case 'DIRECT':
      return {
        will: CONTRIBUTE_WILL,
        willNot:
          'GitRanks will not push code, open pull requests or write comments in your name. Your own coding agent does that, after you say yes.',
      };
    case 'BOTH':
      return { will: CONTRIBUTE_WILL, willNot: null };
    case 'BUILD':
      return {
        will: BUILD_WILL,
        willNot: 'GitRanks will not write anything to GitHub. You build with your own coding agent, on your computer.',
      };
  }
}

const OWN_LANGUAGE = 'You can ask in your own language.';

/**
 * What to do after Allow, by the tool, since some need one more step before they know GitRanks: Codex reads a plugin in
 * a new session, Claude Code after a reload.
 */
export function afterAllowOf(
  words: AgentAskWords,
  clientName: string | null | undefined,
): { line: string; more: readonly string[] } {
  const name = clientName?.trim() || 'your tool';
  if (words === 'BOTH') return { line: `Then go back to ${name}.`, more: [] };
  const say = words === 'BUILD' ? BUILD_SAY : AGENT_SAY;
  if (/\bcodex\b/i.test(name)) return { line: `Then start a new Codex session and say: ${say}`, more: [OWN_LANGUAGE] };
  if (/\bclaude code\b/i.test(name)) {
    return {
      line: `Then go back to Claude Code and say: ${say}`,
      more: ['If it does not know GitRanks yet, type /reload-plugins first.', OWN_LANGUAGE],
    };
  }
  return { line: `Then go back to ${name} and say: ${say}`, more: [OWN_LANGUAGE] };
}
