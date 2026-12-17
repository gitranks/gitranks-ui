import { describe, expect, it } from 'vitest';

import { issuePromptLineOf, startPromptOf } from './prompt';

describe('the prompts of one issue', () => {
  it('names the issue, and the walkthrough in lesson mode', () => {
    expect(startPromptOf('https://github.com/a/b/issues/1', 'fix')).toBe(
      'Fix https://github.com/a/b/issues/1 with GitRanks',
    );
  });

  it('says over the prompt that it names this issue, with the agent and the work it starts', () => {
    expect(issuePromptLineOf('Claude Code', 'fix')).toBe(
      'It names this issue: Claude Code claims it and starts the fix.',
    );
    expect(issuePromptLineOf('your agent', 'lesson')).toBe(
      'It names this issue: your agent claims it and starts the fix and its walkthrough.',
    );
  });
});
