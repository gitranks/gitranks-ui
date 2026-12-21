import { cacheTag } from 'next/cache';

import { orgTag } from '@/lib/cache/tags';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { PageOrgDocument } from '@/types/generated/operations';

export const fetchOrg = async (login: string) => {
  'use cache';
  cacheTag(orgTag(login));

  const { organization } = (await graphqlDirect(PageOrgDocument, { login })) ?? {};

  return organization;
};
