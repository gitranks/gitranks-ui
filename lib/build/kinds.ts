import type { BuildLanguage, BuildTestKind } from '@/types/generated/graphql';

/*
 * The languages a project is built in and the kinds of its tests, checked where a value comes from outside: an address,
 * a request, the browser's storage.
 */

const LANGUAGES: Record<BuildLanguage, true> = { typescript: true, python: true };
const TEST_KINDS: Record<BuildTestKind, true> = { end: true, gold: true };

const isKeyOf = (kinds: object, value: unknown) => typeof value === 'string' && Object.hasOwn(kinds, value);

/** Whether a value is one of the languages a project is built in. */
export const isBuildLanguage = (value: unknown): value is BuildLanguage => isKeyOf(LANGUAGES, value);

/** Whether a value is one of the two kinds of test: the one at the end of a project, and the gold one a week later. */
export const isBuildTestKind = (value: unknown): value is BuildTestKind => isKeyOf(TEST_KINDS, value);
