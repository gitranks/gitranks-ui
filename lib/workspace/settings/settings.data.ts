import 'server-only';

import { cache } from 'react';

import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { ContributeSetDocument, type ContributeSetFieldsFragment } from '@/lib/workspace/graphql/set.generated';
import {
  ContributeEmailSettingsDocument,
  type ContributeEmailSettingsFieldsFragment,
  ContributeProfileLanguagesDocument,
  ContributeProviderInterestsDocument,
} from '@/lib/workspace/graphql/settings.generated';
import type { ContributeComingSoonProvider } from '@/types/generated/graphql';

/** The languages the matching moment shows. */
export const PROFILE_LANGUAGES_MAX = 4;

/** The signed-in user's strongest languages on their profile, by name; none when it is not answered. */
export async function loadProfileLanguages(): Promise<string[]> {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return [];

  try {
    const { user } = await graphqlDirect(
      ContributeProfileLanguagesDocument,
      { login: githubLogin, limit: PROFILE_LANGUAGES_MAX },
      { source: 'ssr', githubLogin },
    );
    return (user?.sLangs ?? []).map(({ name }) => name).filter(Boolean);
  } catch {
    return [];
  }
}

/** The coming-soon providers the signed-in user asked to be told about; none when the API does not answer (yet). */
export async function loadProviderInterests(): Promise<ContributeComingSoonProvider[]> {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return [];

  try {
    const { contribute } = await graphqlDirect(ContributeProviderInterestsDocument, undefined, {
      source: 'ssr',
      githubLogin,
    });
    const interests = contribute?.providerInterests;
    return Array.isArray(interests) ? interests.filter((provider) => typeof provider === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * What the signed-in user works on: the mode, the lists and the ignored repos. Null when signed out (nothing is asked
 * then) or the API hides them; `undefined` when the API does not answer. Read once per request.
 */
export const loadContributeSet = cache(async (): Promise<ContributeSetFieldsFragment | null | undefined> => {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return null;

  try {
    const { contributeSet } = await graphqlDirect(ContributeSetDocument, undefined, {
      source: 'ssr',
      githubLogin,
    });
    return contributeSet;
  } catch {
    return undefined;
  }
});

/**
 * The Email rows of Settings for the signed-in user. Null when signed out or when the API hides it (Settings leaves the
 * group out then); undefined when the read failed, so the group says so and offers to try again. Read once per request.
 */
export const loadContributeEmailSettings = cache(
  async (): Promise<ContributeEmailSettingsFieldsFragment | null | undefined> => {
    const githubLogin = await viewerLogin();
    if (!githubLogin) return null;

    try {
      const { contributeEmailSettings } = await graphqlDirect(ContributeEmailSettingsDocument, undefined, {
        source: 'ssr',
        githubLogin,
      });
      return contributeEmailSettings ?? null;
    } catch {
      return undefined;
    }
  },
);
