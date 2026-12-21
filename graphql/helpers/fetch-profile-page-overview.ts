import { cacheTag } from 'next/cache';

import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { PageProfileOverviewDocument } from '@/types/generated/operations';
import { profileCacheTag } from '@/utils/profile-refresh';

export const fetchProfilePageOverview = async (login: string, context: string = 'global') => {
  'use cache';
  cacheTag(profileCacheTag(login));

  const isGlobalContext = context === 'global';

  const { user } = (await graphqlDirect(PageProfileOverviewDocument, { login, isGlobalContext })) ?? {};

  return user;
};
