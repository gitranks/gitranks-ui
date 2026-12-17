import { describe, expect, it } from 'vitest';

import { continueIssueOf } from './continue-page';

describe('continueIssueOf: the issue the agent’s link names', () => {
  it('reads <owner>/<repo>#<number> into its name and a prompt with its GitHub link', () => {
    const issue = continueIssueOf('vercel/next.js#12345');
    expect(issue?.name).toBe('vercel/next.js#12345');
    expect(issue?.prompt).toContain('https://github.com/vercel/next.js/issues/12345');
    expect(issue?.prompt).toContain('GitRanks');
  });

  it('nothing, or anything else, gives no issue', () => {
    for (const raw of [
      null,
      undefined,
      '',
      'vercel/next.js',
      'vercel/next.js#0',
      'a/b/c#1',
      'vercel/..#1',
      '-x/y#1',
      'x/y#1<script>',
      'https://github.com/x/y/issues/1',
    ])
      expect(continueIssueOf(raw)).toBeNull();
  });
});
