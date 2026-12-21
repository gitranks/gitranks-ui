import type { FC } from 'react';

import { FetchUserButtonForNotFoundPage } from './components/fetch-user-button';
import RandomMonsterAvatar from '@/components/shared/monster-avatar/monster-avatar';
import { ProfileLoginFromUrl } from '@/components/shared/profile-login-from-url';
import {
  AvatarAndNameContainer,
  AvatarContainer,
  LeftColumnContainer,
  NameContainer,
  PageContainer,
} from '@/components/shared/profile-page-backbone';
import type { UserFetchingStatus } from '@/types/generated/graphql';

type NotFoundProps = {
  fetchingStatus?: UserFetchingStatus | null;
  fetchingUpdatedAt?: number | null;
};

export const NotFound: FC<NotFoundProps> = ({ fetchingStatus, fetchingUpdatedAt }) => {
  return (
    <PageContainer>
      <LeftColumnContainer className="gap-8">
        <AvatarAndNameContainer>
          <AvatarContainer className="overflow-hidden rounded-full bg-muted">
            <RandomMonsterAvatar className="w-[80%] h-[80%] top-[10%] left-[10%] absolute animate-avatar-entry" />
          </AvatarContainer>
          <NameContainer className="flex flex-col gap-2">
            <h1 className="font-semibold text-2xl">
              <ProfileLoginFromUrl />
            </h1>
            <h2 className="text-muted-foreground">
              @<ProfileLoginFromUrl />
            </h2>
          </NameContainer>
        </AvatarAndNameContainer>
      </LeftColumnContainer>
      <div className="flex-grow flex flex-col gap-6 items-center justify-center text-center">
        <p className="text-2xl md:text-4xl font-semibold">404: User Not Found (Yet)</p>
        <p>
          We couldn’t find that user in our catalog. Push the button below and we’ll run a fresh{' '}
          <code className="bg-muted p-1 rounded-sm">git fetch</code> for you.
        </p>
        <FetchUserButtonForNotFoundPage fetchingStatus={fetchingStatus} fetchingUpdatedAt={fetchingUpdatedAt} />
      </div>
    </PageContainer>
  );
};

export default NotFound;
