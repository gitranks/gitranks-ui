// @vitest-environment jsdom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { FollowChannel, FollowEvents, FollowPackage, FollowRow } from '@/lib/follow/follow.types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next-auth/react', () => ({ signIn: vi.fn(async () => undefined) }));

const { FollowDialog } = await import('./follow-dialog');
const { failureView } = await import('@/lib/follow/follow-copy');

// The dialog's state: what each opening starts from, what a late answer may change, and what a press sends and says.
// How the button and the dialog work together is in `follow-slot.spec.tsx`.

const ALL: FollowEvents = { notable: true, digest: true, milestones: true };
const ONE: FollowPackage[] = [{ registry: 'npm', name: 'react-resize-detector' }];
const TWO: FollowPackage[] = [...ONE, { registry: 'npm', name: 'use-debounce' }];

const followOf = (id: string, channel: FollowChannel, events = ALL, pkg = ONE[0]): FollowRow =>
  ({ id, channel, package: pkg, status: 'active', events }) as FollowRow;
const option = (channel: string, linked: boolean | null = null) => ({
  channel,
  open: true,
  limit: 20,
  linked,
  addressHint: null,
  rankUpdates: null,
});
/** A signed-in viewer's channels: a verified email, and a Telegram chat the account has. */
const CHANNELS = {
  channels: [option('email', true), option('telegram', true)],
  dependents: 16,
  notable: 4,
  verifiedEmail: 'octo@example.com',
};
const FAILS = Symbol('fails');

type Answer = (body: { followId?: string } & Record<string, unknown>) => unknown;

describe('FollowDialog', () => {
  let container: HTMLDivElement;
  let root: Root;
  let answers: Record<string, Answer>;
  let fetchMock: ReturnType<typeof vi.fn>;
  /** What the slot around the dialog holds, set from a test. */
  let slot: { setOpen: (open: boolean) => void; setFollows: (follows: FollowRow[]) => void; follows: FollowRow[] };

  function Slot({ packages, start, login }: { packages: FollowPackage[]; start: FollowRow[]; login: string }) {
    const [open, setOpen] = useState(true);
    const [follows, setFollows] = useState(start);
    slot = { setOpen, setFollows, follows };
    return (
      <FollowDialog
        open={open}
        onOpenChange={setOpen}
        packages={packages}
        label="react-resize-detector"
        login={login || undefined}
        follows={follows}
        onFollowsChange={setFollows}
      />
    );
  }

  /** Opens the dialog for a signed-in viewer; for a visitor with `login` empty. */
  const render = async (start: FollowRow[] = [], packages = ONE, login = 'octocat') => {
    await act(async () => root.render(<Slot packages={packages} start={start} login={login} />));
  };
  const dialog = () => document.body.querySelector('[role="dialog"]') as HTMLElement;
  const button = (text: string, scope: ParentNode = dialog()) =>
    [...scope.querySelectorAll('button')].find((el) => el.textContent?.trim() === text);
  const row = (channel: FollowChannel) => dialog().querySelector(`[data-channel="${channel}"]`) as HTMLElement;
  const click = async (el: Element | null | undefined) => {
    expect(el).toBeTruthy();
    await act(async () => (el as HTMLElement).click());
  };
  const isOn = (box: Element | null | undefined) => box?.getAttribute('aria-checked') === 'true';
  /** The switches of "What to send", in order: notable, digest, milestones. */
  const switches = () => [...dialog().querySelectorAll('fieldset:first-of-type [role="checkbox"]')];
  const switchesOn = () => switches().map(isOn);
  const boxOf = (channel: FollowChannel) => row(channel).querySelector('[role="checkbox"]');
  const title = () => dialog().querySelector('h2')?.textContent;
  const notes = () => [...dialog().querySelectorAll('li')].map((note) => note.textContent);
  const sent = (path: string) =>
    fetchMock.mock.calls
      .filter(([url]) => String(url).startsWith(path))
      .map(([, init]) => JSON.parse((init as RequestInit | undefined)?.body?.toString() ?? 'null'));

  beforeEach(() => {
    answers = {
      '/api/follow/channels': () => CHANNELS,
      '/api/follow/state': () => ({ follows: [] }),
      '/api/follow/start': () => ({ refusal: null, notHeld: [], results: [] }),
      '/api/follow/change': () => ({ follow: null }),
    };
    fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      const path = Object.keys(answers).find((start) => url.startsWith(start));
      const answer = path && (await answers[path](init?.body ? JSON.parse(init.body as string) : {}));
      if (answer instanceof Response) return answer;
      return answer === FAILS ? Response.json({ error: 'failed' }, { status: 500 }) : Response.json(answer);
    });
    vi.stubGlobal('fetch', fetchMock);
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    document.body.innerHTML = '';
    vi.unstubAllGlobals();
  });

  describe('what it starts from', () => {
    it('asks nothing while closed, and once more at each opening, starting afresh', async () => {
      await render();
      expect(sent('/api/follow/channels')).toHaveLength(1);
      await click(switches()[1]);
      await click(boxOf('telegram'));
      expect(switchesOn()).toEqual([true, false, true]);
      expect(isOn(boxOf('telegram'))).toBe(false);

      await act(async () => slot.setOpen(false));
      expect(sent('/api/follow/channels')).toHaveLength(1);
      await act(async () => slot.setOpen(true));
      expect(sent('/api/follow/channels')).toHaveLength(2);
      expect(switchesOn()).toEqual([true, true, true]);
      expect(isOn(boxOf('telegram'))).toBe(true);

      // What was changed in the last opening counts no more: late follows set the form again.
      await act(async () => slot.setFollows([followOf('f1', 'email', { ...ALL, digest: false })]));
      expect(switchesOn()).toEqual([true, false, true]);
    });

    it('shows the form again at the next opening, not what the last press became', async () => {
      await render();
      await click(button('Follow'));
      expect(dialog().textContent).not.toContain('What to send');
      await click(button('Close'));
      await act(async () => slot.setOpen(true));
      expect(dialog().textContent).toContain('What to send');
    });

    it('shows no channels of the last opening while it asks again', async () => {
      await render();
      expect(row('email')).toBeTruthy();
      await act(async () => slot.setOpen(false));
      answers['/api/follow/channels'] = () => new Promise(() => {});
      await act(async () => slot.setOpen(true));
      expect(dialog().textContent).toContain('Loading…');
      expect(row('email')).toBeNull();
    });

    it('asks nothing again, and keeps the form, when the page around it is drawn again', async () => {
      await render();
      await click(switches()[1]);
      await render([], [...ONE]);
      expect(sent('/api/follow/channels')).toHaveLength(1);
      expect(switchesOn()).toEqual([true, false, true]);
    });

    it('closes a visitor’s Email row that the last opening left open', async () => {
      await render([], ONE, '');
      await click(button('Connect', row('email')));
      expect(button('Sign in with GitHub', row('email'))).toBeTruthy();
      await act(async () => slot.setOpen(false));
      await act(async () => slot.setOpen(true));
      expect(button('Connect', row('email'))).toBeTruthy();
      expect(button('Sign in with GitHub', row('email'))).toBeUndefined();
    });

    it('drops the channels that answer after it was closed', async () => {
      let answer: (value: unknown) => void = () => {};
      answers['/api/follow/channels'] = () => new Promise((resolve) => (answer = resolve));
      await render();
      expect(dialog().textContent).toContain('Loading…');
      const late = answer;
      await act(async () => slot.setOpen(false));
      await act(async () => slot.setOpen(true));
      await act(async () => late(CHANNELS));
      expect(dialog().textContent).toContain('Loading…');
      await act(async () => answer({ ...CHANNELS, channels: [option('email', true)] }));
      expect(row('email')).toBeTruthy();
      expect(row('telegram')).toBeNull();
    });

    it('takes the switches and the channels from follows that arrive late', async () => {
      await render();
      await act(async () => slot.setFollows([followOf('f1', 'email', { ...ALL, digest: false })]));
      expect(switchesOn()).toEqual([true, false, true]);
      expect(button('Unfollow', row('email'))).toBeTruthy();
      expect(isOn(boxOf('telegram'))).toBe(true);
    });

    it('turns on a channel whose follow has gone since', async () => {
      await render([followOf('f1', 'email')]);
      expect(button('Unfollow', row('email'))).toBeTruthy();
      await act(async () => slot.setFollows([]));
      expect(isOn(boxOf('email'))).toBe(true);
    });

    it('never starts a channel again whose follow arrived after a change of the form', async () => {
      await render();
      await click(boxOf('telegram'));
      expect(button('Follow')?.disabled).toBe(false);
      await act(async () => slot.setFollows([followOf('f1', 'email')]));
      expect(button('Follow')?.disabled).toBe(true);
    });

    it.each([
      ['a switch', () => switches()[2], [true, true, false], true],
      ['a channel', () => boxOf('telegram'), [true, true, true], false],
    ])('leaves the form as the person changed it: %s', async (_, press, on, telegram) => {
      await render();
      await click(press());
      await act(async () => slot.setFollows([followOf('f1', 'email', { ...ALL, digest: false })]));
      expect(switchesOn()).toEqual(on);
      expect(isOn(boxOf('telegram'))).toBe(telegram);
    });
  });

  describe('its button', () => {
    it('waits for something to send and somewhere to send it', async () => {
      await render();
      expect(button('Follow')?.disabled).toBe(false);
      for (const box of switches()) await click(box);
      expect(button('Follow')?.disabled).toBe(true);
      await click(switches()[0]);
      expect(button('Follow')?.disabled).toBe(false);
      await click(boxOf('email'));
      await click(boxOf('telegram'));
      expect(button('Follow')?.disabled).toBe(true);
    });

    it('says Save when only the switches of existing follows changed', async () => {
      await render([followOf('f1', 'email'), followOf('f2', 'telegram')]);
      expect(button('Follow')?.disabled).toBe(true);
      await click(switches()[1]);
      expect(button('Save')?.disabled).toBe(false);
      await click(switches()[1]);
      expect(button('Follow')?.disabled).toBe(true);
    });

    it('counts a removed follow no more', async () => {
      answers['/api/follow/change'] = () => ({ follow: { ...followOf('f1', 'email'), status: 'removed' } });
      await render([followOf('f1', 'email')]);
      await click(boxOf('telegram'));
      await click(button('Unfollow', row('email')));
      await click(switches()[1]);
      expect(button('Save')).toBeUndefined();
      expect(button('Follow')?.disabled).toBe(true);
    });

    it('takes no second press, and no other change, while one is on its way', async () => {
      let answer: (value: unknown) => void = () => {};
      answers['/api/follow/start'] = () => new Promise((resolve) => (answer = resolve));
      await render();
      await click(button('Follow'));
      expect(button('Follow…')?.disabled).toBe(true);
      expect((boxOf('telegram') as HTMLButtonElement).disabled).toBe(true);
      await act(async () => answer({ refusal: null, notHeld: [], results: [] }));
      expect(dialog().textContent).not.toContain('What to send');
    });
  });

  describe('a press', () => {
    it('follows on the channels that are on, then reads the follows again', async () => {
      const now = [followOf('f1', 'telegram')];
      answers['/api/follow/state'] = () => ({ follows: now });
      await render();
      await click(boxOf('email'));
      await click(button('Follow'));
      expect(sent('/api/follow/start')).toEqual([{ packages: ONE, events: ALL, channels: ['telegram'] }]);
      expect(sent('/api/follow/change')).toEqual([]);
      expect(slot.follows).toEqual(now);
    });

    it('keeps the follows it has when they cannot be read again', async () => {
      const now = [followOf('f1', 'email')];
      answers['/api/follow/state'] = () => FAILS;
      await render(now);
      await click(button('Follow'));
      expect(sent('/api/follow/state')).toHaveLength(1);
      expect(slot.follows).toEqual(now);
    });

    it('says why nothing was followed', async () => {
      answers['/api/follow/start'] = () => Response.json({ error: 'sign_in' }, { status: 401 });
      await render();
      await click(button('Follow'));
      expect(title()).toBe(failureView('sign_in').title);
      expect(notes()).toEqual(failureView('sign_in').notes.map((note) => note.text));
    });

    it('reads no follows for a visitor', async () => {
      answers['/api/follow/channels'] = () => ({ channels: [option('telegram')], dependents: 16, notable: 4 });
      await render([], ONE, '');
      await click(button('Connect', row('telegram')));
      await click(button('Follow'));
      expect(sent('/api/follow/start')).toHaveLength(1);
      expect(sent('/api/follow/state')).toEqual([]);
    });

    it('saves the switches on every follow, and says so', async () => {
      const events = { ...ALL, digest: false };
      answers['/api/follow/change'] = ({ followId }) => ({
        follow: followOf(String(followId), followId === 'f1' ? 'email' : 'telegram', events),
      });
      await render([followOf('f1', 'email'), followOf('f2', 'telegram')]);
      await click(switches()[1]);
      await click(button('Save'));
      expect(sent('/api/follow/change')).toEqual([
        { followId: 'f1', events },
        { followId: 'f2', events },
      ]);
      expect(sent('/api/follow/start')).toEqual([]);
      expect(sent('/api/follow/state')).toEqual([]);
      expect(title()).toBe('Saved');
      expect(notes()).toEqual(['What we send is updated on the channels you follow on.']);
      expect(button('Back')).toBeUndefined();
      expect(slot.follows.map((follow) => follow.events)).toEqual([events, events]);
    });

    it('says when a follow was not updated, keeps the ones that were, and goes back to the form', async () => {
      const events = { ...ALL, digest: false };
      answers['/api/follow/change'] = ({ followId }) =>
        followId === 'f1' ? { follow: followOf('f1', 'email', events) } : FAILS;
      await render([followOf('f1', 'email'), followOf('f2', 'telegram')]);
      await click(switches()[1]);
      await click(button('Save'));
      expect(notes()).toEqual(['Some of your follows were not updated. Try again in a few minutes.']);
      expect(slot.follows.map((follow) => follow.events)).toEqual([events, ALL]);
      expect(title()).toBe('Partly saved');
      await click(button('Back'));
      expect(switchesOn()).toEqual([true, false, true]);
      expect(button('Save')?.disabled).toBe(false);

      // The next press sends only what did not go through.
      answers['/api/follow/change'] = () => ({ follow: followOf('f2', 'telegram', events) });
      await click(button('Save'));
      expect(sent('/api/follow/change').slice(2)).toEqual([{ followId: 'f2', events }]);
      expect(title()).toBe('Saved');
      expect(slot.follows.map((follow) => follow.events)).toEqual([events, events]);
    });

    it('sends nothing for a follow that has the switches already', async () => {
      const events = { ...ALL, digest: false };
      answers['/api/follow/change'] = () => ({ follow: followOf('f1', 'email', events) });
      await render([followOf('f1', 'email'), followOf('f2', 'telegram', events)]);
      await click(switches()[1]);
      await click(button('Save'));
      expect(sent('/api/follow/change')).toEqual([{ followId: 'f1', events }]);
      expect(title()).toBe('Saved');
    });

    it('never says Saved when no follow was updated', async () => {
      answers['/api/follow/change'] = () => FAILS;
      await render([followOf('f1', 'email'), followOf('f2', 'telegram')]);
      await click(switches()[1]);
      await click(button('Save'));
      expect(title()).toBe('Not saved');
      expect(notes()).toEqual(['Your follows were not updated. Try again in a few minutes.']);
    });

    it('says "some" at a second failure when an earlier press updated the others', async () => {
      const events = { ...ALL, digest: false };
      answers['/api/follow/change'] = ({ followId }) =>
        followId === 'f1' ? { follow: followOf('f1', 'email', events) } : FAILS;
      await render([followOf('f1', 'email'), followOf('f2', 'telegram')]);
      await click(switches()[1]);
      await click(button('Save'));
      await click(button('Back'));
      await click(button('Save'));
      expect(title()).toBe('Not saved');
      expect(notes()).toEqual(['Some of your follows were not updated. Try again in a few minutes.']);
    });

    it.each([
      ['is gone', null],
      ['was unfollowed elsewhere', { ...followOf('f1', 'email'), status: 'removed' }],
    ])('says so, and shows it, when the follow to update %s', async (_, follow) => {
      answers['/api/follow/change'] = () => ({ follow });
      await render([followOf('f1', 'email')]);
      await click(boxOf('telegram'));
      await click(switches()[1]);
      await click(button('Save'));
      expect(title()).toBe('Not saved');
      expect(notes()).toEqual(['You no longer follow react-resize-detector on Email, so nothing changed there.']);
      await click(button('Back'));
      expect(button('Unfollow', row('email'))).toBeUndefined();
      expect(boxOf('email')).toBeTruthy();
    });

    it('never says a channel is not followed any more when the same press follows on it again', async () => {
      const again = TWO.map((pkg, index) => followOf(`n${index}`, 'email', ALL, pkg));
      answers['/api/follow/start'] = () => ({
        refusal: null,
        notHeld: [],
        results: TWO.map((pkg) => ({ channel: 'email', package: pkg, result: 'active', url: null, limit: null })),
      });
      answers['/api/follow/state'] = () => ({ follows: again });
      await render([followOf('f1', 'email')], TWO);
      await click(boxOf('telegram'));
      await click(boxOf('email'));
      await click(switches()[1]);
      await click(button('Follow'));
      expect(sent('/api/follow/change')).toHaveLength(1);
      expect(title()).toBe('You follow react-resize-detector');
      expect(notes()).toEqual(['Following on Email. We write to octo@example.com.']);
      expect(slot.follows).toEqual(again);
    });

    it.each([
      ['the follow has the switches by now', { ...ALL, digest: false }, true, []],
      ['the follow still has the old ones', ALL, true, ['Some of your follows were not updated.']],
      ['the follows cannot be read again', ALL, false, []],
    ])('after a save that failed and a follow on the same channel: %s', async (_, events, readable, said) => {
      const chosen = { ...ALL, digest: false };
      answers['/api/follow/change'] = () => FAILS;
      answers['/api/follow/start'] = () => ({
        refusal: null,
        notHeld: [],
        results: TWO.map((pkg) => ({ channel: 'email', package: pkg, result: 'active', url: null, limit: null })),
      });
      answers['/api/follow/state'] = () =>
        readable ? { follows: [followOf('f1', 'email', events), followOf('f2', 'email', chosen, TWO[1])] } : FAILS;
      await render([followOf('f1', 'email')], TWO);
      await click(boxOf('telegram'));
      await click(boxOf('email'));
      await click(switches()[1]);
      await click(button('Follow'));
      const problems = notes().filter((note) => note?.includes('not updated'));
      expect(problems).toHaveLength(said.length);
      for (const [index, text] of said.entries()) expect(problems[index]).toContain(text);
    });

    it('says the session has ended when that is why nothing was saved', async () => {
      answers['/api/follow/change'] = () => Response.json({ error: 'sign_in' }, { status: 401 });
      await render([followOf('f1', 'email')]);
      await click(boxOf('telegram'));
      await click(switches()[1]);
      await click(button('Save'));
      expect(notes()).toEqual([
        'Your follows were not updated. Your session has ended. Sign in again and try once more.',
      ]);
    });

    it('both follows and saves: the new channel first, then what was saved', async () => {
      const events = { ...ALL, milestones: false };
      const steps: string[] = [];
      answers['/api/follow/change'] = () => {
        steps.push('change');
        return { follow: followOf('f1', 'email', events) };
      };
      answers['/api/follow/start'] = () => {
        steps.push('start');
        return FAILS;
      };
      answers['/api/follow/state'] = () => {
        steps.push('state');
        return { follows: [followOf('f1', 'email', events)] };
      };
      await render([followOf('f1', 'email')]);
      await click(switches()[2]);
      await click(button('Follow'));
      expect(steps).toEqual(['change', 'start', 'state']);
      expect(sent('/api/follow/start')).toEqual([{ packages: ONE, events, channels: ['telegram'] }]);
      expect(notes()).toHaveLength(2);
      expect(notes()[1]).toBe('What we send is updated on the channels you follow on.');
      expect(title()).not.toBe('Saved');
    });
  });

  describe('Unfollow', () => {
    const start = [followOf('f1', 'email'), followOf('f2', 'email', ALL, TWO[1])];

    it('removes the channel’s follow of every package, and leaves the channel off', async () => {
      answers['/api/follow/change'] = ({ followId }) => ({
        follow: { ...start.find(({ id }) => id === followId), status: 'removed' },
      });
      await render(start, TWO);
      await click(button('Unfollow', row('email')));
      expect(sent('/api/follow/change')).toEqual([
        { followId: 'f1', remove: true },
        { followId: 'f2', remove: true },
      ]);
      expect(slot.follows.map(({ status }) => status)).toEqual(['removed', 'removed']);
      expect(isOn(boxOf('email'))).toBe(false);
      expect(dialog().textContent).not.toContain('Not unfollowed');
    });

    it('removes the follow of its own channel alone, and takes no second press on the way', async () => {
      let answer: (value: unknown) => void = () => {};
      answers['/api/follow/change'] = () => new Promise((resolve) => (answer = resolve));
      await render([followOf('f1', 'email'), followOf('f2', 'telegram')]);
      await click(button('Unfollow', row('email')));
      expect(sent('/api/follow/change')).toEqual([{ followId: 'f1', remove: true }]);
      expect(button('Unfollow', row('email'))?.disabled).toBe(true);
      expect(button('Unfollow', row('telegram'))?.disabled).toBe(true);
      await act(async () => answer({ follow: { ...followOf('f1', 'email'), status: 'removed' } }));
      expect(slot.follows.map(({ status }) => status)).toEqual(['removed', 'active']);
    });

    it('says in the row what was not removed, and the next press removes only that', async () => {
      answers['/api/follow/change'] = ({ followId }) =>
        followId === 'f2' ? FAILS : { follow: { ...start[0], status: 'removed' } };
      await render(start, TWO);
      await click(button('Unfollow', row('email')));
      expect(row('email').textContent).toContain('Still following use-debounce on Email. Try again in a few minutes.');
      expect(row('email').textContent).toContain('Following 1 of 2');
      expect(slot.follows.map(({ status }) => status)).toEqual(['removed', 'active']);
      // The channel is not turned on: a press of Follow would bring back what was just removed.
      expect(isOn(boxOf('email'))).toBe(false);

      // A second failure still names what is left: the other package was removed.
      await click(button('Unfollow', row('email')));
      expect(row('email').textContent).toContain('Still following use-debounce on Email. Try again in a few minutes.');

      answers['/api/follow/change'] = () => ({ follow: { ...start[1], status: 'removed' } });
      await click(button('Unfollow', row('email')));
      expect(sent('/api/follow/change').slice(3)).toEqual([{ followId: 'f2', remove: true }]);
      expect(slot.follows.map(({ status }) => status)).toEqual(['removed', 'removed']);
      expect(dialog().textContent).not.toContain('Still following');
      expect(button('Unfollow', row('email'))).toBeUndefined();
    });

    it('at the next opening leaves the rest off: a change of a switch saves, and follows nothing', async () => {
      answers['/api/follow/channels'] = () => ({ ...CHANNELS, channels: [option('email', true)] });
      answers['/api/follow/change'] = ({ followId, remove }) => {
        if (followId === 'f2' && remove) return FAILS;
        return {
          follow: remove ? { ...start[0], status: 'removed' } : { ...start[1], events: { ...ALL, digest: false } },
        };
      };
      await render(start, TWO);
      await click(button('Unfollow', row('email')));
      await act(async () => slot.setOpen(false));
      await act(async () => slot.setOpen(true));
      expect(isOn(boxOf('email'))).toBe(false);
      expect(button('Follow')?.disabled).toBe(true);
      await click(switches()[1]);
      await click(button('Save'));
      expect(title()).toBe('Saved');
      expect(sent('/api/follow/start')).toEqual([]);
    });

    it('leaves a partly followed channel off when its follows arrive late, before the channels or after', async () => {
      await render([], TWO);
      expect(isOn(boxOf('email'))).toBe(true);
      await act(async () => slot.setFollows([start[1]]));
      expect(isOn(boxOf('email'))).toBe(false);

      await act(async () => slot.setOpen(false));
      await act(async () => slot.setFollows([]));
      let answer: (value: unknown) => void = () => {};
      answers['/api/follow/channels'] = () => new Promise((resolve) => (answer = resolve));
      await act(async () => slot.setOpen(true));
      await act(async () => slot.setFollows([start[1]]));
      await act(async () => answer(CHANNELS));
      expect(isOn(boxOf('email'))).toBe(false);
      expect(isOn(boxOf('telegram'))).toBe(true);
    });

    it('keeps the part in the Email row of an account with no verified email', async () => {
      answers['/api/follow/channels'] = () => ({ ...CHANNELS, verifiedEmail: null });
      await render([start[1]], TWO);
      expect(row('email').textContent).toContain('Following 1 of 2');
      expect(button('Unfollow', row('email'))).toBeTruthy();
      expect(button('Sign in again', row('email'))).toBeTruthy();
    });

    it('says the session has ended when that is why nothing was removed', async () => {
      answers['/api/follow/change'] = () => Response.json({ error: 'sign_in' }, { status: 401 });
      await render([start[0]]);
      await click(button('Unfollow', row('email')));
      expect(row('email').textContent).toContain(
        'Not unfollowed on Email. Your session has ended. Sign in again and try once more.',
      );
    });

    it('is offered at the next opening too for what is still followed', async () => {
      await render([start[1]], TWO);
      expect(row('email').textContent).toContain('Following 1 of 2');
      await click(button('Unfollow', row('email')));
      expect(sent('/api/follow/change')).toEqual([{ followId: 'f2', remove: true }]);
    });

    it('takes a follow that is gone already as removed', async () => {
      await render([start[0]]);
      await click(button('Unfollow', row('email')));
      expect(slot.follows).toEqual([]);
      expect(button('Unfollow', row('email'))).toBeUndefined();
      expect(dialog().textContent).not.toContain('Not unfollowed');
    });

    it('drops what it said at the next try, and at the next opening', async () => {
      answers['/api/follow/change'] = () => FAILS;
      await render([start[0]]);
      await click(button('Unfollow', row('email')));
      expect(dialog().textContent).toContain('Not unfollowed on Email.');
      await act(async () => slot.setOpen(false));
      await act(async () => slot.setOpen(true));
      expect(dialog().textContent).not.toContain('Not unfollowed');

      await click(button('Unfollow', row('email')));
      expect(dialog().textContent).toContain('Not unfollowed on Email.');
      answers['/api/follow/change'] = () => ({ follow: { ...start[0], status: 'removed' } });
      await click(button('Unfollow', row('email')));
      expect(dialog().textContent).not.toContain('Not unfollowed');
    });
  });
});
