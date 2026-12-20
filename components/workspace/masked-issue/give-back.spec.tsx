// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GivenBack, NotForMe } from './give-back';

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
const button = (label: string) =>
  [...container.querySelectorAll<HTMLElement>('button, a')].find(
    (each) => each.textContent?.replace('⏎', '').trim() === label,
  ) ?? null;
const press = (element: HTMLElement | null) =>
  act(async () => {
    if (!element) throw new Error('No button');
    element.click();
  });
const statuses = () => [...container.querySelectorAll('[role="status"]')].map((each) => each.textContent);
const textarea = () => container.querySelector('textarea') as HTMLTextAreaElement;
const type = (value: string) =>
  act(async () => {
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
    setter?.call(textarea(), value);
    textarea().dispatchEvent(new Event('input', { bubbles: true }));
  });

describe('Not for me', () => {
  it('is two lines and one button that skips the issue, saying what that does held or not', async () => {
    const onSkip = vi.fn();
    await render(<NotForMe onSkip={onSkip} held />);
    expect(container.querySelector('h2')?.textContent).toBe('Not for me');
    expect(container.textContent).toContain(
      'Skip this issue. It leaves your list for good, and others can take it at once.',
    );
    await press(button('Skip this issue'));
    expect(onSkip).toHaveBeenCalledOnce();
    await render(<NotForMe onSkip={onSkip} held={false} />);
    expect(container.textContent).toContain('Skip this issue. It leaves your list for good.');
    expect(container.textContent).not.toContain('others can take it');
  });

  it('waits in its place while it skips the issue', async () => {
    const onSkip = vi.fn();
    await render(<NotForMe onSkip={onSkip} held sending />);
    await press(button('Skipping…'));
    expect(onSkip).not.toHaveBeenCalled();
  });
});

describe('after a skip on the page', () => {
  it('keeps "Not for me" in place, with the reasons of an issue shown in full and the note', async () => {
    await render(<GivenBack backHref="/contribute" skipped="full" />);
    expect(container.querySelector('h1')).toBeNull();
    expect(container.querySelector('h2')?.textContent).toBe('Not for me');
    expect(container.textContent).toContain('Skipped. It will not be shown to you again.');
    expect([...container.querySelectorAll('[aria-pressed]')]).toHaveLength(6);
    expect(container.querySelector('textarea')).not.toBeNull();
  });

  it('offers the two reasons that need no look for an issue never shown in full', async () => {
    await render(<GivenBack backHref="/contribute" skipped="hidden" />);
    expect([...container.querySelectorAll('[aria-pressed]')].map((each) => each.textContent)).toEqual([
      'Too hard for me',
      'Not interesting to me',
    ]);
  });
});

describe('after giving back', () => {
  it('offers the six reasons, none pressed, and the note, with nothing to fill in', async () => {
    await render(<GivenBack backHref="/learn/issues" />);
    expect(container.querySelector('h1')?.textContent).toBe('You gave this issue back');
    const reasons = [...container.querySelectorAll('[aria-pressed]')];
    expect(reasons.map((each) => each.textContent)).toEqual([
      'Someone is already working on it',
      'It is already fixed',
      'Not a project for me',
      'Too hard for me',
      'The issue is not clear',
      'Wrong language or lesson',
    ]);
    expect(reasons.every((each) => each.getAttribute('aria-pressed') === 'false')).toBe(true);
    expect(button('Save the note')?.hasAttribute('disabled')).toBe(true);
    expect(button('Back to Issues')?.getAttribute('href')).toBe('/learn/issues');
    expect(container.textContent).toContain('The next issue has taken its place.');
  });

  it('saves each reason when it is pressed, on and off, and says so', async () => {
    const onReason = vi.fn(async () => true);
    await render(<GivenBack backHref="/learn/issues" onReason={onReason} />);
    await press(button('It is already fixed'));
    expect(onReason).toHaveBeenLastCalledWith('FIXED', true);
    expect(button('It is already fixed')?.getAttribute('aria-pressed')).toBe('true');
    expect(statuses()[0]).toBe('Saved.');
    await press(button('It is already fixed'));
    expect(onReason).toHaveBeenLastCalledWith('FIXED', false);
    expect(button('It is already fixed')?.getAttribute('aria-pressed')).toBe('false');
  });

  it('lets a reason go back when it was not saved', async () => {
    await render(<GivenBack backHref="/learn/issues" onReason={async () => false} />);
    await press(button('Too hard for me'));
    expect(button('Too hard for me')?.getAttribute('aria-pressed')).toBe('false');
    expect(statuses()[0]).toBe('Not saved. Try again.');
  });

  it('lets only the reason that failed go back, and keeps one pressed meanwhile', async () => {
    let fail: (ok: boolean) => void = () => {};
    const onReason = vi.fn((reason: string) =>
      reason === 'TOO_HARD' ? new Promise<boolean>((done) => (fail = done)) : Promise.resolve(true),
    );
    await render(<GivenBack backHref="/learn/issues" onReason={onReason} />);
    await press(button('Too hard for me'));
    await press(button('It is already fixed'));
    await act(async () => fail(false));
    expect(button('Too hard for me')?.getAttribute('aria-pressed')).toBe('false');
    expect(button('It is already fixed')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('shows the reasons and the note saved before', async () => {
    await render(<GivenBack backHref="/learn/issues" reasons={['TAKEN', 'UNCLEAR']} note="Planned rewrite." />);
    const pressed = [...container.querySelectorAll('[aria-pressed="true"]')].map((each) => each.textContent);
    expect(pressed).toEqual(['Someone is already working on it', 'The issue is not clear']);
    expect(textarea().value).toBe('Planned rewrite.');
    expect(button('Save the note')?.hasAttribute('disabled')).toBe(true);
  });

  it('saves the note with its own button', async () => {
    const onNote = vi.fn(async () => true);
    await render(<GivenBack backHref="/learn/issues" onNote={onNote} />);
    await type('  A rewrite of the sidebar is planned.  ');
    await press(button('Save the note'));
    expect(onNote).toHaveBeenCalledWith('A rewrite of the sidebar is planned.');
    expect(statuses()[1]).toBe('Saved.');
    expect(button('Save the note')?.hasAttribute('disabled')).toBe(true);
    expect(textarea().maxLength).toBe(1000);
  });
});
