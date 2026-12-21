import 'server-only';

import * as startFlowGql from './graphql/start-flow.generated';
import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type { ContributeLanguage } from '@/lib/workspace/contribute.types';
import { LANGUAGES } from '@/lib/workspace/format';
import type DocumentNode from '@/types/typed-document-node';

export const ContributeFlowLanguagesDocument = startFlowGql.ContributeFlowLanguagesDocument as unknown as DocumentNode<{
  contributeProfileLanguages: ContributeLanguage[] | null;
}>;

/**
 * The profile's languages, for the second step's line of languages and the dialog's start when nothing is saved: read
 * on their own, so a failed read (or an API without the field) gives none and the line reads "every language". None
 * signed out, without a question.
 */
export async function loadFlowProfileLanguages(): Promise<ContributeLanguage[]> {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return [];
  try {
    const { contributeProfileLanguages } = await graphqlDirect(ContributeFlowLanguagesDocument, undefined, {
      source: 'ssr',
      githubLogin,
    });
    return (contributeProfileLanguages ?? []).filter((language) => Object.hasOwn(LANGUAGES, language));
  } catch {
    return [];
  }
}
