import { cacheTag } from 'next/cache';

import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { profileCacheTag } from '@/lib/profile/profile-refresh';
import { PageProfileRepositoriesDocument } from '@/types/generated/operations';

export const fetchProfilePageRepositories = async (login: string, context: string = 'global') => {
  'use cache';
  cacheTag(profileCacheTag(login));

  const isGlobalContext = context === 'global';
  const { user } = (await graphqlDirect(PageProfileRepositoriesDocument, { login, isGlobalContext })) ?? {};

  return user;
};
