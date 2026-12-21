import { cacheTag } from 'next/cache';

import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { profileCacheTag } from '@/lib/profile/profile-refresh';
import { PageProfileOverviewDocument } from '@/types/generated/operations';

export const fetchProfilePageOverview = async (login: string, context: string = 'global') => {
  'use cache';
  cacheTag(profileCacheTag(login));

  const isGlobalContext = context === 'global';

  const { user } = (await graphqlDirect(PageProfileOverviewDocument, { login, isGlobalContext })) ?? {};

  return user;
};
