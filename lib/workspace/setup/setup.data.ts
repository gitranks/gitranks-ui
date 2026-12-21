import 'server-only';

import { cache } from 'react';

import { setupStateOf } from './setup-state';
import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type { ContributeSetupState } from '@/lib/workspace/contribute.types';
import { ContributeSetupDocument, ContributeSetupStateDocument } from '@/lib/workspace/graphql/setup.generated';

/**
 * Where the viewer's GitRanks setup stands (`ContributeSetupState`). The read itself starts the first read of an
 * account with no profile, so a new account is `setting-up` at once. `none` signed out. When the API does not answer
 * the state, its older yes or no for "being set up" stands in (no: `failed`, which offers "Try again"); `failed` when
 * neither answers. Read once per request.
 */
export const loadContributeSetupState = cache(async (): Promise<ContributeSetupState> => {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return 'none';
  const options = { source: 'ssr' as const, githubLogin };
  try {
    const { contributeSetupState } = await graphqlDirect(ContributeSetupStateDocument, undefined, options);
    const state = setupStateOf(contributeSetupState);
    if (state) return state;
  } catch {
    // The older field below.
  }
  try {
    const { contributeSetup } = await graphqlDirect(ContributeSetupDocument, undefined, options);
    return contributeSetup === true ? 'setting-up' : 'failed';
  } catch {
    return 'failed';
  }
});

/**
 * Whether the viewer's GitRanks account is being set up: a new GitHub account GitRanks is reading for the first time,
 * so Contribute cannot answer for it yet. False signed out and on any failure. Read once per request.
 */
export const loadContributeSetup = cache(
  async (): Promise<boolean> => (await loadContributeSetupState()) === 'setting-up',
);
