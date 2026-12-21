import type { BuildLanguage } from '@/types/generated/graphql';

/** The language to show, of those a page has: the picked one, else the build's, else the first. */
export function shownLanguageOf(
  languages: readonly BuildLanguage[],
  picked: BuildLanguage | null,
  build: BuildLanguage | null,
): BuildLanguage | null {
  if (picked && languages.includes(picked)) return picked;
  if (build && languages.includes(build)) return build;
  return languages[0] ?? null;
}
