import 'server-only';

import { cache } from 'react';

import { fairUseNoticeIdOf } from './fair-use';
import { viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import {
  ContributeFairUseNoticeDocument,
  type ContributeFairUseNoticeFieldsFragment,
  ContributeFairUseNoticesDocument,
  type ContributeFairUseNoticesFieldsFragment,
} from '@/lib/workspace/graphql/fair-use.generated';

/**
 * What the top of Contribute shows about fair use for the signed-in user: the Terms banner, the open messages, the
 * block's and the list cut's line. Null signed out, when the API hides it or does not answer: nothing is shown then.
 * Read once per request.
 */
export const loadFairUseNotices = cache(async (): Promise<ContributeFairUseNoticesFieldsFragment | null> => {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return null;
  try {
    const { contributeFairUseNotices } = await graphqlDirect(ContributeFairUseNoticesDocument, undefined, {
      source: 'ssr',
      githubLogin,
    });
    return contributeFairUseNotices ?? null;
  } catch {
    return null;
  }
});

/**
 * One of the signed-in user's messages, for its answer page; null for an id the API never gives, another user's, none,
 * signed out or any failure: the page is not found then.
 */
export async function loadFairUseNotice(noticeId: string): Promise<ContributeFairUseNoticeFieldsFragment | null> {
  const id = fairUseNoticeIdOf(noticeId);
  const githubLogin = await viewerLogin();
  if (!id || !githubLogin) return null;
  try {
    const { contributeFairUseNotice } = await graphqlDirect(
      ContributeFairUseNoticeDocument,
      { id },
      { source: 'ssr', githubLogin },
    );
    return contributeFairUseNotice ?? null;
  } catch {
    return null;
  }
}
