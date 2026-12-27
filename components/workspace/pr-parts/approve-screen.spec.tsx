// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApproveScreen, type ApproveScreenProps } from './approve-screen';
import {
  prAgentResult,
  prApprovals,
  prFlagged,
  prFlaggedLockfile,
  prFlaggedPatch,
  prLinks,
  prPatch,
} from '@/lib/workspace/__fixtures__/pull-request';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }) }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const render = (node: ReactNode) => act(async () => root.render(node));
const text = () => container.textContent ?? '';
const button = (label: string) =>
  [...container.querySelectorAll<HTMLElement>('button, a')].find((each) =>
    each.textContent?.trim().startsWith(label),
  ) ?? null;
const press = (element: HTMLElement | null) =>
  act(async () => {
    if (!element) throw new Error('No control');
    element.click();
  });
const key = (init: KeyboardEventInit) =>
  act(async () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...init }));
  });
const type = (field: HTMLInputElement | HTMLTextAreaElement | null, value: string) =>
  act(async () => {
    if (!field) throw new Error('No field');
    const proto = field instanceof HTMLInputElement ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
const note = () => container.querySelector('[data-note]');
const screen = (props: Partial<ApproveScreenProps> = {}) =>
  render(
    <ApproveScreen
      made="LEARN"
      issueNumber={431}
      approval={prApprovals.send}
      patch={prPatch}
      links={{ answers: prLinks.answers, lesson: prLinks.lesson }}
      {...props}
    />,
  );

describe('Approve, right after the walkthrough', () => {
  it('reads in order: the card with the facts, what the agent did, the pull request, then the change', async () => {
    await screen({ result: prAgentResult });
    const heads = [...container.querySelectorAll('h2')].map((each) => each.textContent);
    expect(heads).toEqual([
      'Read the change, then send the pull request',
      'What your agent did',
      'Your pull request',
      'The change',
      'File by file',
    ]);
    expect(text()).toContain('You finished the walkthrough.');
    expect(button('See your answers')?.getAttribute('href')).toBe(prLinks.answers);
    expect([...container.querySelectorAll('[data-fact]')].map((each) => each.getAttribute('data-fact'))).toEqual([
      'tests',
      'proof',
      'risk',
      'size',
    ]);
    expect(container.querySelector('[data-fact="proof"]')?.textContent).toBe(
      'Its new test fails without the fix, so it tests this bug.',
    );
    expect(container.querySelectorAll('[data-agent-checks] li')).toHaveLength(4);
    expect(container.querySelector('[data-audience="private"]')?.textContent).toBe('Only you see this');
    expect(container.querySelector<HTMLInputElement>('input')?.value).toBe(
      'Cap the retry list when a webhook keeps failing',
    );
    // The description opens as the project will see it; what is added under it is drawn, never its raw HTML.
    expect(container.querySelector('[data-preview]')).not.toBeNull();
    expect(container.querySelector('[data-footer]')?.textContent).toContain('Added under your text');
    expect(container.querySelector('[data-footer]')?.textContent).not.toContain('<sub>');
    expect(container.querySelector('[data-fact="size"]')?.textContent).toBe('4 files: 86 lines added, 12 removed.');
    // The change, file by file, in the site's own viewer.
    expect(text()).toContain('delivery/retry.go');
    expect(text()).toContain('delivery/retry_test.go');
    expect(note()?.textContent).toContain('GitRanks shows on a public page how it was made.');
    expect(container.querySelector('[data-approve-card] [role="checkbox"]')).toBeNull();
    expect(container.querySelector('[data-lesson-later]')?.textContent).toBe(
      'After it is sent: questions on A stack: last in, first out, if you want them.',
    );
  });

  it('says only what the agent reported: no checks, no report, no lines for them', async () => {
    await screen({ approval: { ...prApprovals.send, change: { ...prApprovals.send.change, summary: null } } });
    expect([...container.querySelectorAll('[data-fact]')].map((each) => each.getAttribute('data-fact'))).toEqual([
      'size',
    ]);
    expect(container.querySelector('[data-agent-report]')).toBeNull();
  });

  it('keeps the buttons at the window’s foot once the card scrolls away', async () => {
    let seen: (entries: Partial<IntersectionObserverEntry>[]) => void = () => {};
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: typeof seen) {
          seen = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    const onSend = vi.fn();
    await screen({ onSend });
    expect(container.querySelector('[data-approve-bar]')).toBeNull();
    await act(async () => seen([{ isIntersecting: false, boundingClientRect: { top: -40 } as DOMRect }]));
    const bar = container.querySelector('[data-approve-bar]');
    expect(bar?.textContent).toContain('Send the pull request');
    await press(bar?.querySelector('button') ?? null);
    expect(onSend).toHaveBeenCalledTimes(1);
    // Below the window, not yet read to: no bar.
    await act(async () => seen([{ isIntersecting: false, boundingClientRect: { top: 900 } as DOMRect }]));
    expect(container.querySelector('[data-approve-bar]')).toBeNull();
    vi.unstubAllGlobals();
  });

  it('sends on the button, or on Ctrl + Enter; Enter alone does nothing', async () => {
    const onSend = vi.fn();
    await screen({ onSend });
    await key({});
    expect(onSend).not.toHaveBeenCalled();
    await key({ ctrlKey: true });
    expect(onSend).toHaveBeenCalledWith({
      title: 'Cap the retry list when a webhook keeps failing',
      description: prApprovals.send.description,
      signOff: false,
    });
    await key({ metaKey: true });
    expect(onSend).toHaveBeenCalledTimes(2);
    await press(button('Send the pull request'));
    expect(onSend).toHaveBeenCalledTimes(3);
  });

  it('previews the description as GitHub shows it, never as HTML', async () => {
    await screen({
      approval: {
        ...prApprovals.send,
        description: 'Some `code` here.\n\n<script>alert(1)</script>\n\n![x](https://x.y/a.png)',
      },
    });
    await press(button('Preview'));
    const preview = container.querySelector('[data-preview]');
    expect(preview?.textContent).toContain('Fixes #431');
    expect(preview?.querySelector('code')?.textContent).toBe('code');
    expect(preview?.querySelector('script, img')).toBeNull();
    expect(button('Preview')?.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('something is needed first', () => {
  it('shows each need where it is fixed, names both in the card, and the button waits', async () => {
    const onSend = vi.fn();
    await screen({ approval: prApprovals.needs, onSend });
    expect(container.querySelector('[data-prefix]')?.textContent).toContain(
      'This project wants a title to start with fix:',
    );
    expect(note()?.textContent).toBe('Needed before sending: a title that starts with “fix:”, and the sign-off.');
    expect((button('Send the pull request') as HTMLButtonElement).disabled).toBe(true);
    await key({ ctrlKey: true });
    expect(onSend).not.toHaveBeenCalled();

    await press(button('Add “fix:”'));
    expect(container.querySelector<HTMLInputElement>('input')?.value).toBe(
      'fix: Cap the retry list when a webhook keeps failing',
    );
    expect(container.querySelector('[data-prefix]')).toBeNull();
    expect(note()?.textContent).toBe('Needed before sending: the sign-off.');
    await press(container.querySelector<HTMLElement>('[role="checkbox"]'));
    await key({ ctrlKey: true });
    expect(onSend).toHaveBeenCalledWith(expect.objectContaining({ signOff: true }));
  });

  it('asks for a title when it is emptied', async () => {
    await screen();
    await type(container.querySelector('input'), ' ');
    expect(note()?.textContent).toBe('Needed before sending: a title.');
  });
});

describe('what the project and GitRanks add', () => {
  const rule = { hard: true, source: 'a check', types: ['fix'], scopes: null, requireScope: false, pattern: null };
  const field = () => container.querySelector<HTMLInputElement>('input');
  const sends = () => (button('Send the pull request') as HTMLButtonElement).disabled === false;

  it('shows what the title breaks under it, and sends once it is corrected', async () => {
    await screen({ titleRule: rule });
    expect(container.querySelector('[data-title-rule]')?.textContent).toBe(
      'This project wants a title like “fix: short summary”.',
    );
    expect(note()?.textContent).toContain('Needed before sending: a title the project accepts.');
    expect(sends()).toBe(false);
    await type(field(), 'fix: cap the retry list');
    expect(container.querySelector('[data-title-rule]')).toBeNull();
    expect(sends()).toBe(true);
  });

  it('breaks a long path in the reason, so it stays inside the card', async () => {
    await screen({ reason: `it changes files (${'src/'.repeat(40)}index.ts).` });
    expect(container.querySelector('[data-review-reason]')?.classList.contains('break-words')).toBe(true);
  });

  it('sends a title whose draft mark comes off, never a mark alone', async () => {
    await screen({ titleRule: rule });
    await type(field(), 'WIP: fix: cap the retry list');
    expect(sends()).toBe(true);
    await screen({ titleRule: null });
    await type(field(), '[WIP]');
    expect(note()?.textContent).toContain('Needed before sending: a title.');
    expect(field()?.getAttribute('aria-invalid')).toBe('true');
    expect(sends()).toBe(false);
  });

  it('only says it for a rule that no check enforces, and nothing with no rule read', async () => {
    await screen({ titleRule: { ...rule, hard: false } });
    expect(container.querySelector('[data-title-rule]')?.textContent).toContain('You can still send it.');
    expect(field()?.hasAttribute('aria-invalid')).toBe(false);
    expect(sends()).toBe(true);
    await screen({ titleRule: undefined });
    expect(container.querySelector('[data-title-rule]')).toBeNull();
  });

  it('says why the change waits in every state of the card, and what the commits carry', async () => {
    const lines = {
      reason: 'You stopped autopilot from sending this one.',
      coAuthor: 'Each commit also names gitranks.',
    };
    for (const props of [{}, { state: 'failed' as const }, { approval: prApprovals.needs }]) {
      await screen({ ...lines, ...props });
      expect(container.querySelector('[data-approve-card] [data-review-reason]')?.textContent).toBe(lines.reason);
      expect(container.querySelector('[data-co-author]')?.textContent).toBe(lines.coAuthor);
    }
    await screen();
    expect(container.querySelector('[data-review-reason], [data-co-author]')).toBeNull();
  });
});

describe("the card's other states", () => {
  it('goes to GitHub for its permission, and tries again after a failure', async () => {
    await screen({ approval: prApprovals.github });
    expect(note()?.textContent).toContain('GitHub asks you once for permission');
    expect(button('Allow on GitHub and send')).not.toBeNull();
    await screen({ state: 'failed' });
    expect(note()?.textContent).toBe('GitHub could not be reached. Nothing was sent, and your text is kept.');
    expect(button('Send it again')).not.toBeNull();
  });

  it('has the tick on when the settings already give the sign-off', async () => {
    await screen({ approval: prApprovals.signedOff });
    expect(container.querySelector('[role="checkbox"]')?.getAttribute('aria-checked')).toBe('true');
    expect(note()?.getAttribute('data-note')).toBe('plain');
  });

  it("sends it back to the agent from a field in the note's place, and the cross closes it", async () => {
    const onSendBack = vi.fn();
    const onSend = vi.fn();
    await screen({ onSendBack, onSend });
    await press(button('Send it back to your agent'));
    const field = container.querySelector<HTMLTextAreaElement>('[data-send-back] textarea');
    expect(document.activeElement).toBe(field);
    expect(note()).toBeNull();
    expect((button('Send it back') as HTMLButtonElement).disabled).toBe(true);
    await type(field, 'Keep the default as it was.');
    await key({ ctrlKey: true });
    expect(onSendBack).toHaveBeenCalledWith('Keep the default as it was.');
    expect(onSend).not.toHaveBeenCalled();
    await press(container.querySelector('[aria-label="Close without sending it back"]'));
    expect(container.querySelector('[data-send-back]')).toBeNull();
    expect(document.activeElement?.textContent).toBe('Send it back to your agent');
  });
});

describe('while it is sent', () => {
  it('waits: the button says so, and neither key nor button sends again or sends it back', async () => {
    for (const githubAllowed of [true, false]) {
      const onSend = vi.fn();
      const onSendBack = vi.fn();
      await screen({ approval: { ...prApprovals.send, githubAllowed }, state: 'sending', onSend, onSendBack });
      const sending = button('Sending…') as HTMLButtonElement | null;
      expect(sending?.disabled).toBe(true);
      await key({ ctrlKey: true });
      expect(onSend).not.toHaveBeenCalled();
      expect((button('Send it back to your agent') as HTMLButtonElement).disabled).toBe(true);
    }
  });

  it('ignores the send key while a word is being composed', async () => {
    const onSend = vi.fn();
    await screen({ onSend });
    await key({ ctrlKey: true, isComposing: true });
    expect(onSend).not.toHaveBeenCalled();
  });

  it('keeps the field to send it back from sending while a send is under way', async () => {
    const onSendBack = vi.fn();
    await screen({ onSendBack, state: 'sending', initialSendBack: 'Keep the default.' });
    expect((button('Send it back') as HTMLButtonElement).disabled).toBe(true);
    await key({ ctrlKey: true });
    expect(onSendBack).not.toHaveBeenCalled();
  });
});

describe('before the walkthrough is finished', () => {
  it('leads to the walkthrough from the note', async () => {
    await screen({
      approval: { ...prApprovals.send, walkthroughPassed: false },
      links: { walkthrough: prLinks.walkthrough },
    });
    const link = container.querySelector('[data-note] a');
    expect(link?.textContent).toBe('Finish the walkthrough first:');
    expect(link?.getAttribute('href')).toBe(prLinks.walkthrough);
    expect(note()?.textContent).toBe('Finish the walkthrough first: the pull request is sent after it.');
  });
});

describe('Approve in Contribute', () => {
  it('has no line about answers and no lesson after', async () => {
    await screen({ made: 'CONTRIBUTE', approval: prApprovals.contribute });
    expect(text()).not.toContain('walkthrough');
    expect(container.querySelector('[data-lesson-later]')).toBeNull();
    expect(text()).toContain('2 files: 31 lines added, 4 removed.');
  });

  it('leaves out a count of nothing, never "0 lines added"', async () => {
    await screen({
      approval: {
        ...prApprovals.contribute,
        change: { ...prApprovals.contribute.change, files: 1, added: 0, removed: 4 },
      },
    });
    expect(text()).toContain('1 file: 4 lines removed.');
    expect(text()).not.toContain('0 lines');
  });

  it('says a single line in the singular', async () => {
    await screen({ approval: { ...prApprovals.contribute, change: { ...prApprovals.contribute.change, added: 1 } } });
    expect(text()).toContain('1 line added');
  });
});

describe('files to look at before sending', () => {
  it('lists each before the diff, with what to check, and marks it in the diff', async () => {
    await screen({
      made: 'CONTRIBUTE',
      approval: prApprovals.contribute,
      patch: prFlaggedPatch,
      flagged: prFlagged,
      onLeaveOut: vi.fn(),
    });
    const notice = container.querySelector('[data-flagged]');
    expect(notice?.textContent).toContain('Look at these 3 files before you send');
    const rows = [...container.querySelectorAll('[data-flagged-file]')].map((row) =>
      row.getAttribute('data-flagged-file'),
    );
    expect(rows).toEqual(['package-lock.json', '.circleci/config.yml', 'docs/tooltip.png']);
    expect(notice?.textContent).toContain('48 KB');
    // The notice comes before the diff, and each name leads to its file there.
    const diff = container.querySelector('[data-file="package-lock.json"]');
    expect(notice?.compareDocumentPosition(diff as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(notice?.querySelector('a')?.getAttribute('href')).toBe(`#${diff?.id}`);
    expect(diff?.textContent).toContain('Lockfile');
    expect(note()?.textContent).toContain('This change touches a lockfile, a CI file and a binary file');
  });

  it('leaves a file out on its button, and shows it left out', async () => {
    const onLeaveOut = vi.fn();
    await screen({ patch: prFlaggedPatch, flagged: prFlaggedLockfile, onLeaveOut });
    await press(button('Leave it out of the pull request'));
    expect(onLeaveOut).toHaveBeenCalledWith('package-lock.json', true);

    await screen({
      patch: prFlaggedPatch,
      flagged: { ...prFlaggedLockfile, leftOut: ['package-lock.json'] },
      onLeaveOut,
    });
    expect(button('Put it back')).not.toBeNull();
    expect(text()).toContain('Left out. The pull request won’t change package-lock.json.');
    expect(container.querySelector('[data-file="package-lock.json"]')?.getAttribute('data-left-out')).toBe('true');
    // The counts are what the pull request carries: the fixture's 4 files and 86 lines added, less the lockfile.
    expect(text()).toContain('3 files: 74 lines added');
    await press(button('Put it back'));
    expect(onLeaveOut).toHaveBeenLastCalledWith('package-lock.json', false);
  });

  it('says in the card that autopilot held it, in the warning colour', async () => {
    await screen({ patch: prFlaggedPatch, flagged: prFlaggedLockfile, held: true, onLeaveOut: vi.fn() });
    expect(note()?.getAttribute('data-note')).toBe('warning');
    expect(note()?.textContent).toMatch(/^Autopilot didn’t send this one/);
    expect(button('Send the pull request')?.hasAttribute('disabled')).toBe(false);
  });

  it('shows no notice and no marks without files to look at', async () => {
    await screen({ flagged: { files: [], leftOut: [] } });
    expect(container.querySelector('[data-flagged]')).toBeNull();
    expect(note()?.textContent).toContain('Nothing has reached GitHub yet. Once it is sent');
  });

  it('sends nothing while a file is being left out, and keeps the rows focusable', async () => {
    const onSend = vi.fn();
    const onLeaveOut = vi.fn();
    await screen({
      patch: prFlaggedPatch,
      flagged: prFlaggedLockfile,
      onLeaveOut,
      onSend,
      leaving: 'package-lock.json',
    });
    expect(button('Send the pull request')?.hasAttribute('disabled')).toBe(true);
    await key({ ctrlKey: true });
    expect(onSend).not.toHaveBeenCalled();
    const row = button('Leave it out of the pull request');
    expect(row?.hasAttribute('disabled')).toBe(false);
    expect(row?.getAttribute('aria-disabled')).toBe('true');
    await press(row);
    expect(onLeaveOut).not.toHaveBeenCalled();
  });
});
