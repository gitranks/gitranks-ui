import { cacheTag } from 'next/cache';

import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { profileCacheTag } from '@/lib/profile/profile-refresh';
import { PageProfileRanksDocument } from '@/types/generated/operations';

export const fetchProfilePageRanks = async (login: string, context: string = 'global') => {
  'use cache';
  cacheTag(profileCacheTag(login));

  const isGlobalContext = context === 'global';
  const { user } = (await graphqlDirect(PageProfileRanksDocument, { login, isGlobalContext })) ?? {};

  return user;
};
