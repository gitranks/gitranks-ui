// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { AgentPromptCard } from './agent-prompt-card';
import { agentPromptLineOf, agentPromptTitleOf } from '@/lib/contribute/agent-prompt';
import { AGENT_FIRST_PROMPT } from '@/lib/workspace/mcp/clients';

describe('AgentPromptCard', () => {
  it('names the agent, says where to paste the prompt, and counts its copy from its place', () => {
    document.body.innerHTML = renderToStaticMarkup(
      <AgentPromptCard agent="Claude Code" source="contribute_home_copy" />,
    );
    const card = document.querySelector('[data-agent-prompt-card]');
    expect(card?.id).toBe('agent-prompt');
    expect(card?.querySelector('h2')?.textContent).toBe('Paste this into Claude Code');
    expect(card?.querySelector('p')?.textContent).toBe(
      'Claude Code is the agent you connected. It shows you a few issues picked for you and starts on the one you choose.',
    );
    expect(card?.querySelector('pre')?.textContent).toBe(AGENT_FIRST_PROMPT);
    const button = card?.querySelector('button');
    expect(button?.textContent).toBe('Copy the prompt');
    expect(button?.getAttribute('data-contribute-source')).toBe('contribute_home_copy');
  });

  it('says "your agent" when its client is not known', () => {
    for (const agent of [null, 'Your agent']) {
      expect(agentPromptTitleOf(agent)).toBe('Paste this into your agent');
      expect(agentPromptLineOf(agent)).toBe(
        'The agent you connected shows you a few issues picked for you and starts on the one you choose.',
      );
    }
  });
});
