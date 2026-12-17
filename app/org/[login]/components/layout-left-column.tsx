import { ExternalLink, Hourglass, Link2, Mail, MapPin, Timer } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { FC, ReactNode } from 'react';
import { MdOutlineVerified } from 'react-icons/md';
import { PiUsersThree } from 'react-icons/pi';

import { ProfileListItem } from '@/app/profile/[login]/components/profile-list-item';
import {
  ActionsContainer,
  AvatarAndNameContainer,
  AvatarContainer,
  DetailsContainer,
  LeftColumnContainer,
  NameContainer,
  PageContainer,
} from '@/app/profile/[login]/components/profile-page-backbone';
import { Flag } from '@/components/flag/flag';
import { Button } from '@/components/ui/button';
import type { PageOrgQuery } from '@/types/generated/graphql';
import { avatarPath, orgAvatarAlt } from '@/utils/avatar-path';
import { distanceToNow } from '@/utils/distance-to-now';
import { ensureLinkProtocol } from '@/utils/ensure-link-protocol';

type LayoutLeftColumnProps = Readonly<{
  org: PageOrgQuery['organization'];
  children: ReactNode;
}>;

const AVATAR_SIZE = 288;

export const LayoutLeftColumn: FC<LayoutLeftColumnProps> = ({ org, children }) => {
  const showContact = !!org?.email || !!org?.websiteUrl;
  const age = distanceToNow(org?.githubCreatedAt);
  const updated = distanceToNow(org?.updatedAt, { addSuffix: true });

  if (!org) {
    return null;
  }

  return (
    <PageContainer>
      <LeftColumnContainer>
        <AvatarAndNameContainer>
          {!!org.login && (
            <AvatarContainer>
              {/* The page's main image, from this site's own URL: the one its structured data names. */}
              <Image
                src={avatarPath(org.login)}
                alt={orgAvatarAlt(org.login, org.name)}
                className="rounded-full w-full h-full"
                width={AVATAR_SIZE}
                height={AVATAR_SIZE}
                loading="eager"
                fetchPriority="high"
                unoptimized
              />
            </AvatarContainer>
          )}
          <NameContainer>
            <h1 className="font-semibold text-2xl flex items-center gap-1" translate="no">
              {org.name || org.login} {org.isVerified && <MdOutlineVerified className="size-5 fill-positive" />}
            </h1>
            <h2 className="text-muted-foreground" translate="no">
              @{org.login}
            </h2>
          </NameContainer>
        </AvatarAndNameContainer>
        <ActionsContainer>
          <Button size="sm" variant="secondary" className="grow" asChild>
            <Link href={`https://github.com/${org.login}`} target="_blank" rel="noopener noreferrer">
              Open GitHub
              <ExternalLink className="size-4" />
            </Link>
          </Button>
        </ActionsContainer>
        <DetailsContainer>
          <div className="flex flex-col gap-1.5">
            {!!org.location && (
              <ProfileListItem
                value={org.location}
                prefix={<Flag flag={org.countryFlag} className="me-1.5" />}
                Icon={MapPin}
              />
            )}
            {/* An unknown date (null from the API) leaves its line out. */}
            <ProfileListItem value={age && `Profile age: ${age}`} Icon={Hourglass} />
            <ProfileListItem value={updated && `Updated ${updated}`} Icon={Timer} />
            <ProfileListItem value={`Members: ${org.usersCount?.toLocaleString('en-US')}`} Icon={PiUsersThree} />
          </div>
          {showContact && (
            <div className="flex flex-col gap-1.5">
              <h4 className="text-lg font-semibold">Contacts</h4>
              <ProfileListItem value={org.email} url={`mailto:${org.email}`} Icon={Mail} />
              <ProfileListItem value={org.websiteUrl} url={ensureLinkProtocol(org.websiteUrl)} Icon={Link2} />
            </div>
          )}
        </DetailsContainer>
      </LeftColumnContainer>
      <section className="flex flex-col gap-4 w-full">{children}</section>
    </PageContainer>
  );
};
