// @vitest-environment jsdom
import type { Route } from 'next';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { doorsOne } from '@/lib/build/__fixtures__/doors';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// Which of the doors' files were asked for. A file is loaded once in a run, so this stays one test in a file of its
// own: after another test drew a door, a visitor's page asking for the code would no longer show. It sees what the page
// loads by itself, at once or later, not what a click or a hover would load.
const { hint, loaded } = vi.hoisted(() => ({ hint: { present: false }, loaded: new Set<string>() }));
vi.mock('@/lib/auth/session-hint', () => ({ hasSessionHint: () => hint.present }));
vi.mock('./doors/doors-parts', (original) => {
  loaded.add('doors-parts');
  return original();
});
vi.mock('./doors/doors-live', (original) => {
  loaded.add('doors-live');
  return original();
});
vi.mock('./doors/course-build-line', (original) => {
  loaded.add('course-build-line');
  return original();
});
vi.mock('./doors/door-marks', (original) => {
  loaded.add('door-marks');
  return original();
});
vi.mock('./doors/go-further-rows', (original) => {
  loaded.add('go-further-rows');
  return original();
});
vi.mock('./doors/issue-build-line', (original) => {
  loaded.add('issue-build-line');
  return original();
});

const { CourseBuildDoor, GoFurtherDoor, IssueBuildDoor } = await import('./doors-gate');

const LESSON = {
  slug: 'find-duplicates',
  title: 'Find duplicates in one pass with a set',
  href: '/learn/lessons/find-duplicates' as Route,
  learned: false,
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ doors: doorsOne })),
  );
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  vi.useRealTimers();
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

const settle = () => act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
const page = (
  <>
    <CourseBuildDoor course="algorithms" />
    <GoFurtherDoor course="algorithms" parts={{ next: null, issues: null }} today={<ul data-today="">today</ul>} />
    <IssueBuildDoor lesson={LESSON} />
  </>
);

it("loads none of the doors' code for a visitor, and all of it for a signed-in person", async () => {
  // A minute on the page, so that code asked for a while later counts too; then every import on its way ends.
  vi.useFakeTimers();
  await act(async () => root.render(page));
  await act(async () => vi.advanceTimersByTimeAsync(60_000));
  vi.useRealTimers();
  await vi.dynamicImportSettled();
  await settle();
  expect(container.querySelector('[data-today]')).not.toBeNull();
  expect([...loaded]).toEqual([]);

  await act(async () => root.unmount());
  root = createRoot(container);
  hint.present = true;
  await act(async () => root.render(page));
  await vi.waitFor(
    async () => {
      await settle();
      expect([...loaded].sort()).toEqual([
        'course-build-line',
        'door-marks',
        'doors-live',
        'doors-parts',
        'go-further-rows',
        'issue-build-line',
      ]);
    },
    { timeout: 10_000 },
  );
});
