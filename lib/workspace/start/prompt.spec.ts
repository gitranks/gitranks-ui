import { describe, expect, it } from 'vitest';

import { issuePromptLineOf, startPromptOf } from './prompt';

describe('the prompts of one issue', () => {
  it('names the issue', () => {
    expect(startPromptOf('https://github.com/a/b/issues/1')).toBe('Fix https://github.com/a/b/issues/1 with GitRanks');
  });

  it('says over the prompt that it names this issue, with the agent and the work it starts', () => {
    expect(issuePromptLineOf('Claude Code')).toBe('It names this issue: Claude Code takes it and starts the fix.');
  });
});
