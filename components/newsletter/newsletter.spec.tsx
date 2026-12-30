// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { NewsletterView } from '@/lib/newsletter/newsletter.types';

const mocks = vi.hoisted(() => ({
  session: { data: null as { newHere?: true } | null, status: 'unauthenticated' },
  signIn: vi.fn(),
  pathname: '/',
}));
vi.mock('next-auth/react', () => ({ useSession: () => mocks.session, signIn: mocks.signIn }));
vi.mock('next/navigation', () => ({ usePathname: () => mocks.pathname }));
vi.mock('@/components/shared/link/link', () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

const { NewsletterForm } = await import('./newsletter-form');
const { NewsletterRow } = await import('./newsletter-row');

const ADDRESS = 'd•••@example.org';
const CONSENT = 'One email a week with the week';
const fetched = vi.fn();
let host: HTMLDivElement;
let root: Root;

const answers: Record<string, { status?: number; body: unknown }> = {};
const answer = (route: string, body: unknown, status = 200) => {
  answers[`/api/newsletter/${route}`] = { status, body };
};
const signedIn = (view: NewsletterView, newHere?: true) => {
  mocks.session = { data: { newHere }, status: 'authenticated' };
  answer('state', view);
};
const show = (node: ReactNode) => act(async () => root.render(node));
const text = () => host.textContent ?? '';
const button = (name: string) => [...host.querySelectorAll('button')].find((each) => each.textContent === name);
const press = (name: string) =>
  act(async () => {
    const found = button(name);
    if (!found) throw new Error(`no button ${name} in: ${text()}`);
    found.click();
  });
const type = (value: string) =>
  act(async () => {
    const input = host.querySelector('input') as HTMLInputElement;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
const sent = (route: string) =>
  fetched.mock.calls.filter(([path]) => path === `/api/newsletter/${route}`).map(([, init]) => JSON.parse(init.body));

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubEnv('NEXT_PUBLIC_NEWSLETTER', 'all');
  mocks.session = { data: null, status: 'unauthenticated' };
  mocks.pathname = '/';
  mocks.signIn.mockReset();
  window.localStorage.clear();
  window.sessionStorage.clear();
  for (const key of Object.keys(answers)) delete answers[key];
  fetched.mockReset().mockImplementation(async (path: string) => {
    const { status = 500, body } = answers[path] ?? { body: null };
    return new Response(JSON.stringify(body), { status });
  });
  vi.stubGlobal('fetch', fetched);
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('the form, by who reads it', () => {
  it('draws nothing and asks nothing while the email is not offered', async () => {
    vi.stubEnv('NEXT_PUBLIC_NEWSLETTER', '');
    signedIn({ state: 'none', address: ADDRESS });
    await show(<NewsletterForm source="newsletter_page" page />);
    expect(host.innerHTML).toBe('');
    expect(fetched).not.toHaveBeenCalled();
  });

  it('offers a visitor nothing while it is for signed-in people, but the sign-in on its own page', async () => {
    vi.stubEnv('NEXT_PUBLIC_NEWSLETTER', 'signed_in');
    await show(<NewsletterForm source="insights" />);
    expect(host.innerHTML).toBe('');
    await show(<NewsletterForm source="newsletter_page" page />);
    expect(host.querySelector('input')).toBeNull();
    expect(text()).toContain(CONSENT);
    await press('Sign in with GitHub to subscribe');
    expect(mocks.signIn).toHaveBeenCalledTimes(1);
  });

  it('sends a visitor’s typed address with the form it was typed in, and says to look for the link', async () => {
    answer('subscribe', { state: 'confirm_sent' });
    await show(<NewsletterForm source="insights" />);
    expect(text()).toContain(CONSENT);
    expect(fetched).not.toHaveBeenCalled();
    await type('reader@example.org');
    await press('Subscribe');
    expect(sent('subscribe')).toEqual([{ source: 'insights', email: 'reader@example.org' }]);
    expect(text()).toContain('Check your inbox and your spam folder');
  });

  it('subscribes a signed-in person at the account’s address with one press', async () => {
    signedIn({ state: 'none', address: ADDRESS });
    answer('subscribe', { state: 'subscribed' });
    await show(<NewsletterForm source="insights" />);
    expect(text()).toContain(`Send it to ${ADDRESS}`);
    expect(text()).toContain(CONSENT);
    expect(host.querySelector('input')).toBeNull();
    await press('Subscribe');
    expect(sent('subscribe')).toEqual([{ source: 'insights' }]);
    expect(text()).toBe('Subscribed. The next issue comes on Tuesday.');
  });

  it('asks a signed-in person with no verified email for an address', async () => {
    signedIn({ state: 'none', address: null });
    await show(<NewsletterForm source="insights" />);
    expect(host.querySelector('input[type="email"]')).not.toBeNull();
  });

  it('shows nothing while the list is full, but to who is on it', async () => {
    signedIn({ state: 'full', address: ADDRESS });
    await show(<NewsletterForm source="insights" />);
    expect(host.innerHTML).toBe('');
  });

  it('tells a subscriber where it goes, and offers the way out on its own page alone', async () => {
    signedIn({ state: 'subscribed', address: ADDRESS });
    answer('unsubscribe', { state: 'unsubscribed' });
    await show(<NewsletterForm key="a" source="insights" />);
    expect(text()).toBe(`You get the weekly email at ${ADDRESS}.`);
    await show(<NewsletterForm key="b" source="newsletter_page" page />);
    await press('Unsubscribe');
    expect(text()).toBe('You are unsubscribed.');
  });

  it('offers a paused person to start again', async () => {
    signedIn({ state: 'paused', address: ADDRESS });
    await show(<NewsletterForm source="insights" />);
    expect(text()).toContain('came back, so we stopped sending them');
    expect(button('Subscribe')).toBeDefined();
  });

  it.each([
    ['invalid', 'This is not an email address we can write to.'],
    ['limited', 'Please try again tomorrow.'],
    ['full', 'The list is full for now.'],
    ['off', 'Please try again later.'],
    ['a-later-state', 'Please try again later.'],
  ])('answers %s with what to do, and keeps the form', async (state, line) => {
    answer('subscribe', { state });
    await show(<NewsletterForm source="insights" />);
    await type('reader@example.org');
    await press('Subscribe');
    expect(text()).toContain(line);
    expect(button('Subscribe')).toBeDefined();
  });

  it('asks to try later when nothing behind it answers', async () => {
    await show(<NewsletterForm key="a" source="insights" />);
    await type('reader@example.org');
    await press('Subscribe');
    expect(text()).toContain('Please try again later.');
    mocks.session = { data: {}, status: 'authenticated' };
    await show(<NewsletterForm key="b" source="insights" />);
    expect(text()).toBe('Please try again later.');
  });

  it('sends the tab’s tag with a press', async () => {
    const at = '2026-12-01T00:00:00.000Z';
    window.sessionStorage.setItem('tracked_cta_short_ids_v1', JSON.stringify([{ tag: 'Qw7kLm2P', at }]));
    answer('subscribe', { state: 'confirm_sent' });
    await show(<NewsletterForm source="insights" />);
    await type('reader@example.org');
    await press('Subscribe');
    expect(sent('subscribe')[0].touch).toEqual({ tag: 'Qw7kLm2P', landedAt: at });
  });
});

describe('the line after a first sign-in', () => {
  // A page load of its own each time: the module remembers the page it asked on.
  const line = async () => {
    vi.resetModules();
    const { NewsletterSignUpLine } = await import('./newsletter-sign-up-line');
    return <NewsletterSignUpLine />;
  };

  it('is for a person who just signed up, while the email is offered', async () => {
    signedIn({ state: 'none', address: ADDRESS });
    await show(await line());
    expect(host.innerHTML).toBe('');
    signedIn({ state: 'none', address: ADDRESS }, true);
    vi.stubEnv('NEXT_PUBLIC_NEWSLETTER', 'off');
    await show(await line());
    expect(host.innerHTML).toBe('');
    expect(fetched).not.toHaveBeenCalled();
  });

  it.each([
    [{ state: 'full', address: ADDRESS }],
    [{ state: 'subscribed', address: ADDRESS }],
    [{ state: 'none', address: null }],
  ] as [NewsletterView][])('is not drawn for %j', async (view) => {
    signedIn(view, true);
    await show(await line());
    expect(host.innerHTML).toBe('');
  });

  it('subscribes in place, and does not ask again in this browser', async () => {
    signedIn({ state: 'none', address: ADDRESS }, true);
    answer('subscribe', { state: 'subscribed' });
    await show(await line());
    expect(text()).toContain(`Get the week's findings by email, at ${ADDRESS}.`);
    expect(text()).toContain(CONSENT);
    await press('Subscribe');
    expect(sent('subscribe')).toEqual([{ source: 'signup_line' }]);
    expect(text()).toBe('Subscribed. The next issue comes on Tuesday.');
    await show(await line());
    expect(host.innerHTML).toBe('');
  });

  it('ends for good with No thanks, and subscribes nobody', async () => {
    signedIn({ state: 'none', address: ADDRESS }, true);
    await show(await line());
    await press('No thanks');
    expect(host.innerHTML).toBe('');
    await show(await line());
    expect(host.innerHTML).toBe('');
    expect(sent('subscribe')).toEqual([]);
  });

  it('stands on the first page alone', async () => {
    signedIn({ state: 'none', address: ADDRESS }, true);
    const node = await line();
    const Line = node.type;
    await show(<Line key="first" />);
    expect(text()).toContain(ADDRESS);
    mocks.pathname = '/insights';
    await show(<Line key="second" />);
    expect(host.innerHTML).toBe('');
  });
});

describe('the row in Settings', () => {
  const toggle = () => act(async () => host.querySelector('input')?.click());
  const isOn = () => host.querySelector('input')?.checked;

  it('turns on and off in place', async () => {
    answer('subscribe', { state: 'subscribed' });
    answer('unsubscribe', { state: 'unsubscribed' });
    await show(<NewsletterRow view={{ state: 'none', address: ADDRESS }} />);
    expect(text()).toContain(CONSENT);
    await toggle();
    expect([isOn(), text().includes(`You get the weekly email at ${ADDRESS}.`)]).toEqual([true, true]);
    expect(sent('subscribe')).toEqual([{ source: 'settings' }]);
    await toggle();
    expect([isOn(), sent('unsubscribe').length]).toEqual([false, 1]);
  });

  it('moves back and says why when a change does not save', async () => {
    answer('subscribe', { state: 'full' });
    await show(<NewsletterRow view={{ state: 'none', address: ADDRESS }} />);
    await toggle();
    expect([isOn(), text().includes('The list is full for now.')]).toEqual([false, true]);
    await show(<NewsletterRow key="on" view={{ state: 'subscribed', address: ADDRESS }} />);
    await toggle();
    expect([isOn(), text().includes('Please try again later.')]).toEqual([true, true]);
  });

  it('cannot be turned on without a verified address', async () => {
    await show(<NewsletterRow view={{ state: 'none', address: null }} />);
    expect(host.querySelector('input')?.disabled).toBe(true);
    expect(text()).toContain('no verified email address');
  });
});
