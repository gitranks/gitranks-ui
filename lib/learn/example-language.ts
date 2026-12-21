/**
 * The language a topic course's examples show in: the learner's main language when the course has it, else
 * the last one picked on a lesson (kept in this browser), else Python, else the course's first. The server renders
 * the rule without the browser's pick; the page changes the code in place when the person's differs.
 */
export const EXAMPLE_LANGUAGE_KEY = 'gitranks:learn:language:v1';

/** The language last picked on an example in this browser; none when nothing was, or the browser keeps nothing. */
export function readPickedLanguage(): string | null {
  try {
    const value = window.localStorage.getItem(EXAMPLE_LANGUAGE_KEY);
    return value && /^[a-z+#-]{1,20}$/.test(value) ? value : null;
  } catch {
    return null;
  }
}

/** The rule, pure: which of the course's languages to show. */
export function exampleLanguageOf(
  languages: readonly string[],
  { main, picked }: { main: string | null | undefined; picked: string | null },
): string | null {
  if (main && languages.includes(main)) return main;
  if (picked && languages.includes(picked)) return picked;
  if (languages.includes('python')) return 'python';
  return languages[0] ?? null;
}
