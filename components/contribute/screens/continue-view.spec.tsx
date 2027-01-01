// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';

import { ContinueScreen } from './continue-view';
import { AGENT_FIRST_PROMPT, MCP_URL } from '@/lib/workspace/mcp/clients';

describe('ContinueScreen', () => {
  beforeEach(() => {
    document.body.innerHTML = renderToStaticMarkup(<ContinueScreen />);
  });
  const text = (selector: string) => document.querySelector(selector)?.textContent ?? '';

  it('says what Contribute needs: an agent with a terminal', () => {
    expect(text('h1')).toBe('Fix your issue in an agent with a terminal');
    expect(text('main')).toContain('they have no terminal to fix one');
  });

  it('sets up Claude Code and Codex in a terminal, and the Claude app with its install link', () => {
    const claude = document.querySelector('[data-continue-agent="Claude Code"]');
    const codex = document.querySelector('[data-continue-agent="Codex"]');
    expect(claude?.querySelector('pre')?.textContent).toBe(
      `claude mcp add --scope user --transport http gitranks ${MCP_URL}`,
    );
    expect(codex?.querySelector('pre')?.textContent).toContain('codex plugin add gitranks-contribute@gitranks');
    expect(claude?.querySelector('[data-install-link]')?.getAttribute('href')).toMatch(/^claude:\/\//);
    expect(codex?.querySelector('[data-install-link]')).toBeNull();
    expect(claude?.textContent).toContain('press Sync, then Add to this computer, then Connect');
    expect(codex?.textContent).not.toContain('Add to this computer');
  });

  it('gives the prompt to go on with, its copy counted, and the one that names an issue', () => {
    const step = document.querySelector('[data-continue-step="prompt"]');
    expect(step?.querySelector('pre')?.textContent).toBe(AGENT_FIRST_PROMPT);
    expect(step?.querySelector('[data-contribute-source="contribute_continue_copy"]')?.textContent).toBe(
      'Copy the prompt',
    );
    expect(text('[data-continue-issue]')).toContain('Fix <the issue’s GitHub link> with GitRanks');
  });
});
