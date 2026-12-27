import { describe, expect, it } from 'vitest';

import { LANDING_PR_FOOTER, prFooterTextOf } from './landing-copy';

describe("the pull request's footer, as the landing's band quotes it", () => {
  it('holds the words a pull request opened by a person’s own agent ends with', () => {
    expect(LANDING_PR_FOOTER.map(prFooterTextOf)).toEqual([
      'Found with GitRanks Contribute. Written with Claude Code and opened by @mira-dev from their own account.',
      'Something off, or would you rather not get these? https://gitranks.com/contribute/maintainers',
    ]);
  });

  it('links the page for maintainers alone, as GitHub shows a plain address', () => {
    expect(LANDING_PR_FOOTER.map(({ link }) => link)).toEqual(['', 'https://gitranks.com/contribute/maintainers']);
  });

  it('has no long dash and no hyphen standing in for one', () => {
    for (const line of LANDING_PR_FOOTER.map(prFooterTextOf)) expect(line).not.toMatch(/—|–| - /);
  });
});
