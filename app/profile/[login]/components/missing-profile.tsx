'use client';

import { useParams } from 'next/navigation';
import { type FC, useEffect, useState } from 'react';

import { FetchUserButtonForNotFoundPage } from './fetch-user-button';
import { graphqlClient } from '@/lib/graphql/graphql-client';
import type { UserFetchingStatus } from '@/types/generated/graphql';
import { ProfileRemovedDocument } from '@/types/generated/operations';

type MissingProfileProps = {
  fetchingStatus?: UserFetchingStatus | null;
  fetchingUpdatedAt?: number | null;
};

/**
 * What the "not found" page says of a profile GitRanks does not have: fetch it, or, for one that was removed, only that
 * it was (never who asked or why). Asked in the browser, as the page is one for every login. Until the answer, and when
 * it cannot be read, the page offers the fetch: the server refuses one of a removed profile anyway.
 */
export const MissingProfile: FC<MissingProfileProps> = ({ fetchingStatus, fetchingUpdatedAt }) => {
  const { login } = useParams<{ login: string }>();
  const [removedLogin, setRemovedLogin] = useState<string | null>(null);
  const beingFetched = !!fetchingStatus;

  useEffect(() => {
    if (beingFetched) {
      return;
    }

    let current = true;
    graphqlClient(ProfileRemovedDocument, { login })
      .then(({ profileRemoved }) => {
        if (current && profileRemoved) {
          setRemovedLogin(login);
        }
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [login, beingFetched]);

  if (removedLogin === login) {
    return (
      <>
        <p className="text-2xl md:text-4xl font-semibold">404: Profile Not Available</p>
        <p>This profile was removed from GitRanks.</p>
      </>
    );
  }

  return (
    <>
      <p className="text-2xl md:text-4xl font-semibold">404: User Not Found (Yet)</p>
      <p>
        We couldn’t find that user in our catalog. Push the button below and we’ll run a fresh{' '}
        <code className="bg-muted p-1 rounded-sm">git fetch</code> for you.
      </p>
      <FetchUserButtonForNotFoundPage fetchingStatus={fetchingStatus} fetchingUpdatedAt={fetchingUpdatedAt} />
    </>
  );
};
