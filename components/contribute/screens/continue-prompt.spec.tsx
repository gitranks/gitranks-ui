// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ContinuePrompt } from './continue-prompt';
import { continueIssueOf } from '@/lib/contribute/continue-page';
import { AGENT_FIRST_PROMPT } from '@/lib/workspace/mcp/clients';

const draw = (raw: string | null) => {
  document.body.innerHTML = renderToStaticMarkup(<ContinuePrompt issue={continueIssueOf(raw)} />);
  return document.body;
};

describe('ContinuePrompt', () => {
  it('with an issue, the prompt names its link and the line names the issue', () => {
    const body = draw('octo/repo#7');
    expect(body.querySelector('pre')?.textContent).toContain('https://github.com/octo/repo/issues/7');
    expect(body.textContent).toContain('It names octo/repo#7');
    expect(body.querySelector('[data-continue-issue]')).toBeNull();
  });

  it('without one, the prompt asks for an issue and says how to name one', () => {
    const body = draw(null);
    expect(body.querySelector('pre')?.textContent).toBe(AGENT_FIRST_PROMPT);
    expect(body.querySelector('[data-continue-issue]')).not.toBeNull();
  });
});
