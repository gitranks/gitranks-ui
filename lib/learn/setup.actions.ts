'use server';

import {
  type LearnSetupFieldsFragment,
  SaveLearnSetupDocument,
  StartLearnSetupGuessDocument,
} from './graphql/setup.generated';
import { invalidAnswer, type LearnActionResult, learnErrorOf } from './learn-action';
import { setupInputOf } from './setup';
import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type { LearnSetupState } from '@/types/generated/graphql';

/*
 * Set up Learn's writes, each as the session's user and never one named in the arguments. Null data when Learn is not
 * open to the person.
 */

/** Starts our guess when there is no setup and no guess yet; safe on every visit. Answers the setup's state. */
export async function startLearnSetupGuessAction(): Promise<LearnActionResult<LearnSetupState | null>> {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return { ok: false, error: 'SIGNED_OUT' };
  try {
    const data = await graphqlDirect(StartLearnSetupGuessDocument, {}, { source: 'client', githubLogin });
    return { ok: true, data: data.startLearnSetupGuess ?? null };
  } catch (error) {
    return { ok: false, error: learnErrorOf(error) };
  }
}

/**
 * Saves the three fields: a main language of Learn's seven, at most six other languages of the seven (not the main
 * one, each once), and a level of the three. Anything else is refused before the API is asked. From Learn's onboarding
 * (`onboarding: true`) the save also gives the person the Learn sign; the editor's save sends no `onboarding`.
 */
export async function saveLearnSetupAction(
  input: {
    mainLanguage: string;
    otherLanguages: string[];
    level: number;
  },
  options?: { onboarding?: boolean },
): Promise<LearnActionResult<LearnSetupFieldsFragment | null>> {
  const setup = setupInputOf(input);
  if (!setup) return invalidAnswer();
  const githubLogin = await viewerLogin();
  if (!githubLogin) return { ok: false, error: 'SIGNED_OUT' };
  try {
    const variables = options?.onboarding === true ? { setup, onboarding: true } : { setup };
    const data = await graphqlDirect(SaveLearnSetupDocument, variables, { source: 'client', githubLogin });
    return { ok: true, data: data.saveLearnSetup ?? null };
  } catch (error) {
    return { ok: false, error: learnErrorOf(error) };
  }
}
