import { agentPageStatsLineOf } from './agent-page.types';
import { LANDING_QUESTIONS } from './faq';
import type { AgentPageStatsFieldsFragment } from './graphql/agent-page.generated';
import {
  LANDING_BAND_TEXT,
  LANDING_DEFAULTS,
  LANDING_DEFAULTS_HEAD,
  LANDING_HERO,
  LANDING_HOSTED,
  LANDING_INSTALL,
  LANDING_STEPS,
  LANDING_STEPS_TITLE,
} from './landing-copy';
import { CONTRIBUTE_RULES_PATH } from '@/lib/workspace/fair-use/fair-use';
import { PR_FOOTER, prFooterTextOf } from '@/lib/workspace/getting-in/pr-footer';
import { PLUGIN_TOOLS, pluginToolLinesOf } from '@/lib/workspace/mcp/plugin-tools';
import {
  AGENTS_DOC_PATH,
  FAQ_PATH,
  GETTING_IN_PATHS,
  MAINTAINERS_PATH,
  MCP_DOCS_PATH,
  WORKSPACE_PATHS,
} from '@/lib/workspace/paths';

const SITE = 'https://gitranks.com';

/** The day's numbers line; null when they are not there or can't be drawn. */
function statsLineOf(stats: AgentPageStatsFieldsFragment | null | undefined): string | null {
  try {
    // No issue ready: no zero count, the line is left out, as on the page.
    return stats?.readyIssues ? agentPageStatsLineOf(stats) : null;
  } catch {
    return null;
  }
}

/**
 * `/contribute.md`: Contribute's landing in Markdown, for an agent that opens it, in the page's order: what Contribute
 * is, the plugin's install per tool, the hosted agent, the steps, the defaults, what it promises maintainers, the
 * questions, and the page for AI agents.
 * The same words as the page (`landing-copy.ts`, the landing's questions in `faq.ts`); the day's numbers when read.
 * The proof (the newest merged pull requests) is live data and stays out.
 */
export function contributeLandingDocOf(stats: AgentPageStatsFieldsFragment | null | undefined): string {
  const statsLine = statsLineOf(stats);
  const lines = [
    '# GitRanks Contribute',
    '',
    `> ${LANDING_HERO.title}`,
    '',
    LANDING_HERO.lead,
    '',
    LANDING_HERO.terms,
    '',
    ...(statsLine ? [`${statsLine}.`, ''] : []),
    `An AI agent connects over MCP: everything it needs is on the page for AI agents, ${SITE}${AGENTS_DOC_PATH}`,
    '',
    `## ${LANDING_INSTALL.title}`,
    '',
  ];
  for (const tool of PLUGIN_TOOLS) lines.push(...pluginToolLinesOf(tool));
  lines.push(`Another tool: ${SITE}${MCP_DOCS_PATH}`, '', `## ${LANDING_HOSTED.title}`, '', LANDING_HOSTED.text, '');
  for (const { label, value } of LANDING_HOSTED.facts) lines.push(`- ${label}: ${value}`);
  lines.push(`- ${LANDING_HOSTED.action}: ${SITE}${GETTING_IN_PATHS.contributeAgentKey}`, '');
  lines.push(`## ${LANDING_STEPS_TITLE}`, '');
  LANDING_STEPS.forEach((step, index) => {
    lines.push(`${index + 1}. ${step.title} (${step.who}): ${step.text}`);
  });
  lines.push('', `## ${LANDING_DEFAULTS_HEAD.title}`, '', LANDING_DEFAULTS_HEAD.text, '');
  for (const { title, text } of LANDING_DEFAULTS) lines.push(`- ${title}: ${text}`);
  lines.push(
    '',
    '## Honest with maintainers',
    '',
    LANDING_BAND_TEXT,
    '',
    'At the end of the pull request:',
    '',
    // The footer's lines, quoted as one block.
    ...PR_FOOTER.flatMap((line, index) => [...(index ? ['>'] : []), `> ${prFooterTextOf(line)}`]),
    '',
    `For maintainers: ${SITE}${MAINTAINERS_PATH}`,
    '',
    '## Questions',
    '',
  );
  for (const { question, answer, more } of LANDING_QUESTIONS) {
    lines.push(`### ${question}`, '', answer, '');
    if (more) lines.push(`${more.label}: ${SITE}${more.href}`, '');
  }
  lines.push(
    '## More',
    '',
    `- GitRanks Learn: ${SITE}${WORKSPACE_PATHS.learnHome}`,
    `- Contribute: ${SITE}${WORKSPACE_PATHS.contribute}`,
    `- For AI agents: ${SITE}${AGENTS_DOC_PATH}`,
    `- Documentation: ${SITE}${MCP_DOCS_PATH}`,
    `- Questions: ${SITE}${FAQ_PATH}`,
    `- Terms, the rules for issues from GitRanks: ${SITE}${CONTRIBUTE_RULES_PATH}`,
    '',
  );
  return lines.join('\n');
}
