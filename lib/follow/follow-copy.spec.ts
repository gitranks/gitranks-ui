import { describe, expect, it } from 'vitest';

import type {
  FollowChannelOption,
  FollowRow,
  FollowStartAnswer,
  FollowStartOutcome,
  FollowStartResult,
} from './follow.types';
import {
  channelHint,
  chatLinkOf,
  eventSwitches,
  failureView,
  outcomeView,
  savedView,
  unfollowProblem,
} from './follow-copy';
import type { FollowPress } from './follow-state';

const pkg = (name: string) => ({ registry: 'npm', name });
const outcome = (
  channel: FollowStartOutcome['channel'],
  name: string,
  result: FollowStartOutcome['result'],
  extra: Partial<FollowStartOutcome> = {},
): FollowStartOutcome => ({ channel, package: pkg(name), result, url: null, limit: null, ...extra });
const answer = (results: FollowStartOutcome[]): FollowStartAnswer => ({ refusal: null, notHeld: [], results });
const option = (over: Partial<FollowChannelOption>): FollowChannelOption => ({
  channel: 'telegram',
  open: true,
  limit: 20,
  linked: null,
  addressHint: null,
  rankUpdates: null,
  ...over,
});

describe('the Follow dialog’s words', () => {
  it('say how many dependents have 1,000+ stars today only when the numbers came', () => {
    expect(eventSwitches({ dependents: 16, notable: 4 })[0].text).toBe(
      'Right away. Today 4 of its 16 dependents have 1,000+ stars.',
    );
    expect(eventSwitches({ dependents: 1, notable: 1 })[0].text).toBe(
      'Right away. Today 1 of its 1 dependent has 1,000+ stars.',
    );
    expect(eventSwitches({ dependents: null, notable: null })[0].text).toBe('Right away.');
    expect(eventSwitches({ dependents: 0, notable: 0 })[0].text).toBe('Right away.');
    expect(eventSwitches(null).map(({ name }) => name)).toEqual(['notable', 'digest', 'milestones']);
  });

  it('describe each channel row', () => {
    expect(channelHint(option({ linked: false }), false)).toBe('Not connected');
    expect(channelHint(option({ linked: true, rankUpdates: true }), false)).toBe(
      'Connected · you get rank updates here',
    );
    expect(channelHint(option({ linked: true, rankUpdates: false }), false)).toBe('Connected');
    expect(channelHint(option({ channel: 'email', addressHint: 'm•••@gmail.com' }), true)).toBe(
      'Following · m•••@gmail.com',
    );
    expect(channelHint(option({ channel: 'email' }), false, 'octo@example.com')).toBe(
      'octo@example.com · verified on GitHub',
    );
    expect(channelHint(option({ channel: 'email' }), false)).toBe('Not connected');
    const part = { followed: 1, total: 3 };
    expect(channelHint(option({ channel: 'email' }), false, 'octo@example.com', part)).toBe(
      'Following 1 of 3 · octo@example.com',
    );
    expect(channelHint(option({ linked: true }), false, 'octo@example.com', part)).toBe('Following 1 of 3');
  });

  it('open a chat link only on the chat app’s own site', () => {
    expect(chatLinkOf('telegram', 'https://t.me/somebot?start=f_abc')).toBe('https://t.me/somebot?start=f_abc');
    expect(chatLinkOf('whatsapp', 'https://wa.me/1?text=Follow%20x')).toBe('https://wa.me/1?text=Follow%20x');
    expect(chatLinkOf('telegram', 'https://wa.me/1')).toBeNull();
    expect(chatLinkOf('telegram', 'http://t.me/x')).toBeNull();
    expect(chatLinkOf('telegram', 'javascript:alert(1)')).toBeNull();
    expect(chatLinkOf('email', 'https://t.me/x')).toBeNull();
  });
});

describe('what a press on follows became', () => {
  const row = (name: string, channel: FollowRow['channel'] = 'email'): FollowRow => ({
    id: `${channel}-${name}`,
    channel,
    package: pkg(name),
    status: 'active',
    events: { notable: true, digest: true, milestones: true },
  });
  const press = (over: Partial<FollowPress>): FollowPress => ({
    follows: [],
    changed: [],
    ended: [],
    failed: [],
    failure: null,
    ...over,
  });

  it('says what an Unfollow did not remove, by name when it removed a part', () => {
    expect(unfollowProblem('email', press({ ended: [row('a')] }), [])).toBeNull();
    expect(unfollowProblem('email', press({ failed: [row('a')] }), [])).toBe(
      'Not unfollowed on Email. Try again in a few minutes.',
    );
    const failed = ['b', 'c', 'c', 'd'].map((name) => row(name));
    expect(unfollowProblem('email', press({ ended: [row('a')], failed }), [])).toBe(
      'Still following b, c, d on Email. Try again in a few minutes.',
    );
    expect(unfollowProblem('email', press({ ended: [row('a')], failed: [...failed, row('e'), row('f')] }), [])).toBe(
      'Still following b, c, d and 2 more on Email. Try again in a few minutes.',
    );
  });

  it('names the registry of a package whose name another registry has too', () => {
    const npm = row('a');
    const other = { ...row('a'), id: 'pypi-a', package: { registry: 'pypi', name: 'a' } };
    const packages = [
      { registry: 'npm' as const, name: 'a' },
      { registry: 'pypi' as const, name: 'a' },
    ];
    expect(unfollowProblem('email', press({ follows: [other], ended: [npm], failed: [other] }), packages)).toBe(
      'Still following a (PyPI) on Email. Try again in a few minutes.',
    );
  });

  it('says a follow is there no more beside what was saved, by channel', () => {
    const kept = row('b');
    expect(
      savedView(
        press({ follows: [kept], changed: [kept], ended: [row('a'), row('a', 'telegram')] }),
        'x packages',
        kept.events,
      ),
    ).toEqual({
      title: 'Saved',
      notes: [
        { channel: null, tone: 'done', text: 'What we send is updated on the channels you follow on.' },
        {
          channel: 'email',
          tone: 'problem',
          text: 'Some of what you followed on Email is not followed any more, so nothing changed for it.',
        },
        {
          channel: 'telegram',
          tone: 'problem',
          text: 'You no longer follow x packages on Telegram, so nothing changed there.',
        },
      ],
    });
  });
});

describe('what a press of Follow became', () => {
  it('says where an email follow writes', () => {
    expect(outcomeView(answer([outcome('email', 'x', 'active')]), 'x', 'octo@example.com')).toEqual({
      title: 'You follow x',
      notes: [{ channel: 'email', tone: 'done', text: 'Following on Email. We write to octo@example.com.' }],
    });
  });

  it('gives Telegram’s link from the code, to finish in the chat', () => {
    const url = 'https://t.me/somebot?start=f_code';
    const view = outcomeView(answer([outcome('telegram', 'x', 'connect', { url })]), 'x');
    expect(view.title).toBe('One more step');
    expect(view.notes[0]).toMatchObject({ tone: 'next', link: { href: url, label: 'Open Telegram' } });
  });

  it('says a chat link that is not the chat app’s own is not available', () => {
    const view = outcomeView(answer([outcome('telegram', 'x', 'connect', { url: 'https://example.com' })]), 'x');
    expect(view.notes[0]).toMatchObject({ tone: 'problem' });
    expect(view.notes[0].link).toBeUndefined();
  });

  it('says followed when every package is active', () => {
    expect(outcomeView(answer([outcome('telegram', 'x', 'active')]), 'x')).toEqual({
      title: 'You follow x',
      notes: [{ channel: 'telegram', tone: 'done', text: 'Following on Telegram.' }],
    });
  });

  it('says how many of the slot a full chat took', () => {
    const results = [
      ...['a', 'b', 'c'].map((name) => outcome('whatsapp', name, 'active')),
      ...['d', 'e'].map((name) => outcome('whatsapp', name, 'full', { limit: 3 })),
    ];
    expect(outcomeView(answer(results), 'nebula/ui packages').notes).toEqual([
      { channel: 'whatsapp', tone: 'problem', text: 'Followed 3 of 5 on WhatsApp: a chat can follow 3 packages.' },
    ]);
  });

  it.each([
    ['limit', 'too many follow requests'],
    ['closed', "isn't open here yet"],
    ['sign_in', 'with a verified email'],
    ['invalid_email', 'try again in a few minutes'],
  ] as const)('explains a %s refusal, and one the page does not know', (result, words) => {
    const view = outcomeView(answer([outcome('email', 'x', result as FollowStartResult)]), 'x');
    expect(view.title).toBe('Not followed');
    expect(view.notes[0].tone).toBe('problem');
    expect(view.notes[0].text.toLowerCase()).toContain(words.toLowerCase());
  });

  it('names the packages GitRanks has no data for, and says when following is unavailable', () => {
    expect(outcomeView({ refusal: 'not_held', notHeld: [pkg('ghost')], results: [] }, 'ghost').notes[0].text).toBe(
      "GitRanks has no data for ghost yet, so it can't be followed.",
    );
    expect(outcomeView({ refusal: 'unavailable', notHeld: [], results: [] }, 'x')).toEqual(failureView('unavailable'));
  });

  it('keeps the channels in the dialog’s order', () => {
    const view = outcomeView(
      answer([outcome('whatsapp', 'x', 'active'), outcome('email', 'x', 'active'), outcome('telegram', 'x', 'active')]),
      'x',
    );
    expect(view.notes.map(({ channel }) => channel)).toEqual(['email', 'telegram', 'whatsapp']);
  });
});
