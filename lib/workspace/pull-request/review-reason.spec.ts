import { describe, expect, it } from 'vitest';

import { reviewReasonLineOf } from './review-reason';

const line = (reviewReason: string | null | undefined, reviewReasonSource?: string | null) =>
  reviewReasonLineOf({ reviewReason, reviewReasonSource });

describe('why a change waits for the person', () => {
  it.each([
    ['no_email', null, 'no email address'],
    ['notice_late', null, 'could not email you about it in time'],
    ['autopilot_off', null, 'turned off, locked or paused'],
    ['vetoed', null, 'You stopped autopilot'],
    ['own_agent', null, 'your own agent made it'],
    ['override', null, 'You chose to work on this one, so autopilot leaves it to you.'],
    ['beginner_issue', 'good first issue', 'this one is labelled “good first issue”.'],
    ['beginner_issue', null, 'it leaves beginner issues to you.'],
    ['issue_unread', null, 'could not read the issue'],
    ['repo_manual_only', 'CONTRIBUTING.md', 'check each pull request or write its description (CONTRIBUTING.md).'],
    ['repo_manual_only', null, 'check each pull request or write its description.'],
    ['flagged_files', 'package-lock.json', 'files for you to look at first (package-lock.json).'],
  ])('says %s (%s)', (reason, source, words) => {
    expect(line(reason, source)).toContain(words);
  });

  it('says nothing for an ordinary review, a reason it does not know, or one that was not read', () => {
    for (const reason of [null, undefined, '', 'some_new_reason', 'toString']) expect(line(reason)).toBeNull();
  });

  it('leaves the flagged files out where the screen already names them, and only them', () => {
    const flaggedSaid = { flaggedSaid: true };
    expect(reviewReasonLineOf({ reviewReason: 'flagged_files' }, flaggedSaid)).toBeNull();
    expect(reviewReasonLineOf({ reviewReason: 'no_email' }, flaggedSaid)).not.toBeNull();
  });

  it('says that the maintainers keep the issue for newcomers, beside a reason or alone', () => {
    const kept = 'The maintainers keep issues labelled “first-timers-only” for people new to the project.';
    const newcomersLabel = 'first-timers-only';
    expect(reviewReasonLineOf({ newcomersLabel })).toBe(kept);
    expect(reviewReasonLineOf({ reviewReason: 'no_email', newcomersLabel })).toBe(`${line('no_email')} ${kept}`);
  });
});
