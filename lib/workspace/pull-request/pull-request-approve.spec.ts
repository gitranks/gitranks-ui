import { describe, expect, it } from 'vitest';

import {
  approveCardOf,
  approveVersionOf,
  coAuthorLineOf,
  isSendKey,
  neededLineOf,
  neededOf,
  PUBLIC_PAGE_NOTE,
  sendKeyNameOf,
  titleHasPrefix,
  titleRuleBreakOf,
  withPrefix,
} from './pull-request-approve';
import { prApprovals } from '@/lib/workspace/__fixtures__/pull-request';

const key = (patch: Partial<KeyboardEvent>) =>
  ({ key: 'Enter', ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...patch }) as KeyboardEvent;

describe('the title prefix', () => {
  it('reads the prefix letter for letter, after spaces and draft marks, and passes with none', () => {
    expect(titleHasPrefix('fix: cap the list', 'fix:')).toBe(true);
    expect(titleHasPrefix('  fix: cap the list', 'fix:')).toBe(true);
    expect(titleHasPrefix('WIP: fix: cap the list', 'fix:')).toBe(true);
    expect(titleHasPrefix('FIX: cap the list', 'fix:')).toBe(false);
    expect(titleHasPrefix('Cap the list', 'fix:')).toBe(false);
    expect(titleHasPrefix('Cap the list', null)).toBe(true);
  });

  it('adds it once, in front', () => {
    expect(withPrefix('Cap the list', 'fix:')).toBe('fix: Cap the list');
    expect(withPrefix('fix: Cap the list', 'fix:')).toBe('fix: Cap the list');
    expect(withPrefix('FIX: Cap the list', 'fix:')).toBe('fix: Cap the list');
    expect(withPrefix('WIP: Cap the list', '[AI]')).toBe('[AI] Cap the list');
  });
});

describe("the project's rule for a title", () => {
  const rule = {
    hard: true,
    source: 'a check',
    types: ['fix', 'feat'],
    scopes: null,
    requireScope: false,
    pattern: null,
  };

  it('says what a title breaks, and stops the send only for a rule a check enforces', () => {
    expect(titleRuleBreakOf('fix: cap the list', null, rule)).toBeNull();
    expect(titleRuleBreakOf('Cap the list', null, rule)).toEqual({
      text: 'This project wants a title like “fix: short summary”.',
      blocks: true,
    });
    expect(titleRuleBreakOf('bug: cap the list', null, { ...rule, hard: false })).toEqual({
      text: '“bug” is not one of this project’s types: “fix”, “feat”. You can still send it.',
      blocks: false,
    });
  });

  it('reads what follows the prefix, and waits for the prefix and for a title', () => {
    expect(titleRuleBreakOf('[AI] fix: cap the list', '[AI]', rule)).toBeNull();
    expect(titleRuleBreakOf('[AI] Cap the list', '[AI]', rule)?.blocks).toBe(true);
    expect(titleRuleBreakOf('Cap the list', '[AI]', rule)).toBeNull();
    expect(titleRuleBreakOf('  ', null, rule)).toBeNull();
  });

  it('reads the title without its draft marks, as the API does', () => {
    expect(titleRuleBreakOf('WIP: fix: cap', null, rule)).toBeNull();
    expect(titleRuleBreakOf('[WIP] fix: cap', null, rule)).toBeNull();
    expect(titleRuleBreakOf('[AI] WIP: fix: cap', '[AI]', rule)).toBeNull();
    // A listed type that is a draft mark too comes off with the marks.
    const wip = { ...rule, types: ['wip', 'fix'] };
    expect(titleRuleBreakOf('wip: cap the list', null, wip)?.blocks).toBe(true);
    // Behind a prefix that is no tag, the API leaves the mark and refuses the title, with no rule too.
    expect(titleRuleBreakOf('ai: WIP: cap', 'ai:', null)).toEqual({
      text: 'Take the WIP or draft mark out of the title.',
      blocks: true,
    });
  });

  it('says nothing with no rule, a rule that was not read, or a pattern of its own, which is never run', () => {
    expect(titleRuleBreakOf('Cap the list', null, null)).toBeNull();
    expect(titleRuleBreakOf('Cap the list', null, undefined)).toBeNull();
    expect(titleRuleBreakOf('Cap the list', null, { ...rule, pattern: '^X-\\d+' })).toBeNull();
  });
});

describe('whether the commits name gitranks', () => {
  const conventions = (cla: object | null) => ({ cla }) as never;

  it('says so either way, and why not only when it can be the rule alone', () => {
    expect(coAuthorLineOf({ prCoAuthored: true })).toBe('Each commit also names gitranks as a co-author.');
    expect(coAuthorLineOf({ prCoAuthored: false, conventions: conventions(null) })).toBe(
      'The commits do not name gitranks as a co-author: this project does not allow such lines.',
    );
    for (const unsure of [conventions({ check: 'cla/google' }), null, undefined]) {
      expect(coAuthorLineOf({ prCoAuthored: false, conventions: unsure })).toBe(
        'The commits do not name gitranks as a co-author.',
      );
    }
  });

  it('says nothing while it is not known', () => {
    expect(coAuthorLineOf({ prCoAuthored: null })).toBeNull();
    expect(coAuthorLineOf({})).toBeNull();
  });
});

describe('what is needed before sending', () => {
  it('names the title and the sign-off', () => {
    const needs = neededOf(prApprovals.needs, { title: 'Cap the list', signOff: false });
    expect(needs).toEqual(['a title that starts with “fix:”', 'the sign-off']);
    expect(neededLineOf(needs)).toBe('a title that starts with “fix:”, and the sign-off.');
    expect(neededOf(prApprovals.needs, { title: 'fix: Cap', signOff: true })).toEqual([]);
    // A draft mark alone is no title: the API takes it off.
    for (const title of ['  ', '[WIP]']) {
      expect(neededOf(prApprovals.send, { title, signOff: false })).toEqual(['a title']);
    }
    expect(neededOf(prApprovals.send, { title: 'Cap', signOff: false, titleBlocked: true })).toEqual([
      'a title the project accepts',
    ]);
  });
});

describe('the card', () => {
  const draft = { title: 'Cap the list', signOff: false };

  it('says what the public page is, and sends', () => {
    expect(approveCardOf(prApprovals.send, draft, 'ready')).toEqual({
      note: { tone: 'plain', lead: null, text: PUBLIC_PAGE_NOTE },
      button: 'Send the pull request',
      ready: true,
    });
    // A send under way comes first, whatever else the card would say.
    for (const githubAllowed of [true, false]) {
      expect(approveCardOf({ ...prApprovals.send, githubAllowed }, draft, 'sending')).toMatchObject({
        button: 'Sending…',
        ready: false,
      });
    }
  });

  it('waits while something is needed, and names it', () => {
    expect(approveCardOf(prApprovals.needs, draft, 'ready')).toMatchObject({
      note: { tone: 'warning', lead: 'Needed before sending:' },
      ready: false,
    });
  });

  it("goes to GitHub for its permission, tries again after a failure, and waits for Learn's walkthrough", () => {
    expect(approveCardOf(prApprovals.github, draft, 'ready')).toMatchObject({
      button: 'Allow on GitHub and send',
      ready: true,
    });
    expect(approveCardOf(prApprovals.send, draft, 'failed')).toMatchObject({
      note: { tone: 'error' },
      button: 'Send it again',
      ready: true,
    });
    expect(approveCardOf({ ...prApprovals.send, walkthroughPassed: false }, draft, 'ready').ready).toBe(false);
  });
});

describe('the key that sends', () => {
  it('is Ctrl + Enter or ⌘ + Enter, never Enter alone', () => {
    expect(isSendKey(key({ ctrlKey: true }))).toBe(true);
    expect(isSendKey(key({ metaKey: true }))).toBe(true);
    expect(isSendKey(key({}))).toBe(false);
    expect(isSendKey(key({ ctrlKey: true, shiftKey: true }))).toBe(false);
    expect(isSendKey(key({ key: 'a', ctrlKey: true }))).toBe(false);
    // The Enter that ends a word an input method composes never sends.
    expect(isSendKey({ ...key({ ctrlKey: true }), isComposing: true })).toBe(false);
    expect(isSendKey({ ...key({ ctrlKey: true }), keyCode: 229 })).toBe(false);
  });

  it('is named as the platform names it', () => {
    expect(sendKeyNameOf('MacIntel')).toBe('⌘');
    expect(sendKeyNameOf('Win32')).toBe('Ctrl');
  });
});

describe('approveVersionOf', () => {
  it('moves with the proposed text or the change, and stays while they stay', () => {
    const approval = { title: 'Cap the list', description: 'Fixes #4.' };
    const version = approveVersionOf(approval, 'diff');
    expect(approveVersionOf({ ...approval }, 'diff')).toBe(version);
    expect(approveVersionOf({ ...approval, description: 'Fixes #4!' }, 'diff')).not.toBe(version);
    expect(approveVersionOf(approval, 'diff2')).not.toBe(version);
    // The parts are kept apart: moving a letter from the title to the description is another version.
    expect(approveVersionOf({ title: 'ab', description: 'c' }, null)).not.toBe(
      approveVersionOf({ title: 'a', description: 'bc' }, null),
    );
  });
});
