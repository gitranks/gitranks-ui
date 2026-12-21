'use client';

import { createContext, useCallback, useContext, useSyncExternalStore } from 'react';

import { EXAMPLE_LANGUAGE_KEY, exampleLanguageOf, readPickedLanguage } from './example-language';

const listeners = new Set<() => void>();

/**
 * The learner's main language as the page learns it in the browser, for the examples drawn on the server: a lesson's
 * page is the same for everyone, and the person's side, which carries it, comes once the page is up. An example given
 * no main language of its own reads this one.
 */
export const MainLanguageContext = createContext<string | null>(null);

/** The language picked on this page: every example of the page shows it, until the page changes. */
let pagePick: { path: string; language: string } | null = null;

const readPagePick = (): string | null =>
  pagePick && pagePick.path === window.location.pathname ? pagePick.language : null;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === EXAMPLE_LANGUAGE_KEY) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** Keeps a language picked on a lesson, for every page of this browser. */
function pickExampleLanguage(language: string): void {
  try {
    window.localStorage.setItem(EXAMPLE_LANGUAGE_KEY, language);
  } catch {
    // A browser that keeps nothing still shows the language picked on this page.
  }
  for (const listener of listeners) listener();
}

/**
 * The language to show among the course's, and the way to pick another. The server and the first paint apply the rule
 * without the browser's pick (the main language, else Python, else the first), so the page matches what was served;
 * the pick kept in this browser applies once it is read. A tab picked on the page wins on that page, in every example
 * of it and even over the main language, and is kept for the next pages. Without a main language given, the page's
 * (`MainLanguageContext`) applies.
 */
export function useExampleLanguage(
  languages: readonly string[],
  main?: string | null,
): [string | null, (language: string) => void] {
  const fromPage = useContext(MainLanguageContext);
  const picked = useSyncExternalStore(subscribe, readPickedLanguage, () => null);
  const here = useSyncExternalStore(subscribe, readPagePick, () => null);
  const language =
    here && languages.includes(here) ? here : exampleLanguageOf(languages, { main: main || fromPage, picked });
  const pick = useCallback((next: string) => {
    pagePick = { path: window.location.pathname, language: next };
    pickExampleLanguage(next);
  }, []);
  return [language, pick];
}
