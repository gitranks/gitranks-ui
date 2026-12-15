// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_URI = 'https://example.test';
});
const { sendGAEvent, session } = vi.hoisted(() => ({
  sendGAEvent: vi.fn(),
  session: { login: undefined as string | undefined },
}));
vi.mock('@next/third-parties/google', () => ({ sendGAEvent }));
vi.mock('next-auth/react', () => ({
  useSession: () => ({ data: session.login ? { user: { githubLogin: session.login } } : null }),
}));

const { ShareProfileButton } = await import('./share-profile-button');
const { shareCardOptionsOf } = await import('@/lib/profile-share/share-card');
const { manyFacts, numbersFacts } = await import('@/lib/profile-share/__fixtures__/share-card');

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
class NoResize {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as { ResizeObserver?: unknown }).ResizeObserver ??= NoResize;

let root: Root;
let host: HTMLDivElement;
const writeText = vi.fn(async (_text: string) => undefined);

beforeEach(() => {
  session.login = undefined;
  sendGAEvent.mockClear();
  writeText.mockClear();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(new Blob(['png']), { status: 200 })),
  );
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, 'canShare');
  Reflect.deleteProperty(navigator, 'share');
});

const buttonOf = (text: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent?.trim() === text);
const click = (element: Element | null | undefined) =>
  act(async () => {
    (element as HTMLElement).click();
  });
const open = async (facts = manyFacts) => {
  await act(async () => {
    root.render(<ShareProfileButton login={facts.login} options={shareCardOptionsOf(facts)} />);
  });
  await click(buttonOf('Share'));
};
const radioOf = (text: string) =>
  [...document.querySelectorAll('label')].find((label) => label.textContent?.includes(text));
const link = () => document.querySelector<HTMLInputElement>('input[readonly]')?.value;
const picture = () => document.querySelector('[data-profile-share] img')?.getAttribute('src');
const events = () => sendGAEvent.mock.calls.map(([, name, facts]) => [name, facts]);

describe("a profile's Share", () => {
  it('opens on the automatic picture in light, whose link is the plain profile', async () => {
    await open();
    expect(picture()).toBe('/profile/minh-nguyen/card.png');
    expect(link()).toBe('https://example.test/profile/minh-nguyen');
    expect(document.querySelector('[role=dialog]')?.textContent).toContain('Share this profile');
    expect(buttonOf('Share…')).toBeUndefined();
  });

  it('makes the link and the picture of what is chosen, and copies that link', async () => {
    await open();
    await click(radioOf('#3 in Vietnam by stars'));
    await click(radioOf('Dark'));
    expect(picture()).toBe('/profile/minh-nguyen/card.png?lead=country-s&theme=dark');
    expect(link()).toBe('https://example.test/profile/minh-nguyen?card=country-s&theme=dark');
    expect(document.querySelector('a[download]')?.getAttribute('download')).toBe('minh-nguyen-gitranks.png');
    await click(buttonOf('Copy link'));
    expect(writeText).toHaveBeenCalledWith('https://example.test/profile/minh-nguyen?card=country-s&theme=dark');
    expect(document.querySelector('[role=dialog]')?.textContent).toContain('The link is copied.');
  });

  it('shows four leads, the rest on request, and no list with one', async () => {
    await open();
    expect(document.querySelectorAll('[data-profile-share] [role=radiogroup] [role=radio]').length).toBeGreaterThan(0);
    expect(radioOf('#6 in Rust in Vietnam')).toBeUndefined();
    await click(buttonOf('Show 4 more'));
    expect(radioOf('#6 in Rust in Vietnam')).toBeDefined();
    // The focus lands on the first lead the button showed, not on the dialog.
    expect(document.activeElement).toBe(
      document.querySelectorAll('[role=radiogroup][aria-labelledby] button[role=radio]')[4],
    );
    act(() => root.unmount());
    root = createRoot(host);
    await open(numbersFacts);
    expect(document.body.textContent).not.toContain('Lead with');
  });

  it('is "your profile" for its owner, whatever the letter case', async () => {
    session.login = 'Minh-Nguyen';
    await open();
    expect(document.querySelector('[role=dialog]')?.textContent).toContain('Share your profile');
  });

  it('counts what was done with the kind of lead, never whose profile or which language', async () => {
    await open();
    await click(radioOf('#41 in TypeScript worldwide'));
    await click(buttonOf('Copy link'));
    expect(events()).toEqual([
      ['share_dialog_open', { card_lead: 'global', card_automatic: true, card_theme: 'light' }],
      ['share_copy_link', { card_lead: 'lang', card_automatic: false, card_theme: 'light' }],
    ]);
    expect(JSON.stringify(sendGAEvent.mock.calls)).not.toMatch(/minh|typescript/i);
  });

  it('hands the picture and the link to the share sheet where there is one, fetched before the press', async () => {
    const share = vi.fn(async (_data: ShareData) => undefined);
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
    Object.defineProperty(navigator, 'share', { configurable: true, value: share });
    await open();
    expect(fetch).toHaveBeenCalledWith('/profile/minh-nguyen/card.png');
    await click(buttonOf('Share…'));
    const [data] = share.mock.calls[0];
    expect(data.url).toBe('https://example.test/profile/minh-nguyen');
    expect(data.files?.map(({ name, type }) => [name, type])).toEqual([['minh-nguyen-gitranks.png', 'image/png']]);
    expect(events().at(-1)?.[0]).toBe('share_sheet');
  });
});
