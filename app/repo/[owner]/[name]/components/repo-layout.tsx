import { Building2, CalendarDays, Code, Star, Timer, TrendingDown, TrendingUp, UserRound } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { FC, ReactNode } from 'react';
import { FaGithub } from 'react-icons/fa';

import { isRepoRanked } from '../seo';
import { PullButton } from './pull-button';
import { ProfileListItem } from '@/app/profile/[login]/components/profile-list-item';
import {
  ActionRow,
  ActionsContainer,
  AvatarAndNameContainer,
  AvatarContainer,
  DetailsContainer,
  LeftColumnContainer,
  PageContainer,
} from '@/app/profile/[login]/components/profile-page-backbone';
import { ArchivedChip } from '@/components/dependents/archived-chip';
import { ExternalIconButton } from '@/components/external-icon-button/external-icon-button';
import { RepoTierChip } from '@/components/repo-tier-chip/repo-tier-chip';
import { StarCount, StarsNotCountedTag } from '@/components/star-count/star-count';
import { hasStarsNotCounted } from '@/lib/stars-check';
import type { PageRepoQuery } from '@/types/generated/graphql';
import { avatarPath, repoOwnerAvatarAlt } from '@/utils/avatar-path';
import { getRepoOwnerPath } from '@/utils/repo-paths';

type RepoLayoutProps = {
  repo: NonNullable<PageRepoQuery['repo']>;
  /** Where the language links to: its repository ranking, when the repository is ranked. */
  languageUrl?: string;
  /** Drawn at the end of the left column: the tabbed page's Badge row. */
  badgeRow?: ReactNode;
  children: ReactNode;
};

// As wide as the left column, like the profile and organization avatars.
const AVATAR_SIZE = 288;

/** In UTC, as GitHub stores the dates and as the page's summary words them, so both say the same day. */
const SHORT_DATE = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

/** The repository page's frame, like a profile's: the repository on the left, its numbers on the right. */
export const RepoLayout: FC<RepoLayoutProps> = ({ repo, languageUrl, badgeRow, children }) => {
  const { owner, name, nameWithOwner, description, language, stars, gainedThisMonth, createdAt } = repo;
  const readAt = repo.history?.readAt;
  const ownerPath = getRepoOwnerPath(owner, repo.isInOrganization);
  // The page's main image, from this site's own URL: the one its structured data and sitemap name. It answers for any
  // owner, so it is drawn whether or not the repository's data has the owner's avatar.
  const avatar = (
    <Image
      src={avatarPath(owner)}
      alt={repoOwnerAvatarAlt(owner, nameWithOwner)}
      className="h-full w-full rounded-full bg-muted ring-1 ring-border"
      width={AVATAR_SIZE}
      height={AVATAR_SIZE}
      loading="eager"
      fetchPriority="high"
      unoptimized
    />
  );

  return (
    <PageContainer>
      <LeftColumnContainer>
        <AvatarAndNameContainer>
          <AvatarContainer className="shrink-0">
            {/* The owner row below links there too: the avatar is a second way in, out of the tab order. */}
            {ownerPath ? (
              <Link href={ownerPath} prefetch={false} tabIndex={-1} aria-hidden className="block h-full w-full">
                {avatar}
              </Link>
            ) : (
              avatar
            )}
          </AvatarContainer>
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight [overflow-wrap:anywhere]" translate="no">
              <span className="text-muted-foreground">{owner}/</span>
              {name}
            </h1>
            {(isRepoRanked(repo) && !!repo.rank?.tier) || hasStarsNotCounted(repo.starsCheck) ? (
              <div className="flex flex-wrap items-center gap-1.5 self-start">
                {isRepoRanked(repo) && !!repo.rank?.tier && <RepoTierChip tier={repo.rank.tier} />}
                <StarsNotCountedTag check={repo.starsCheck} />
              </div>
            ) : null}
            {repo.isArchived && <ArchivedChip className="self-start" />}
          </div>
        </AvatarAndNameContainer>
        {!!description && <p className="text-sm [overflow-wrap:anywhere]">{description}</p>}
        <ActionsContainer>
          <ActionRow>
            <PullButton
              owner={owner}
              name={name}
              pull={repo.pull && { status: repo.pull.status, requestedAt: repo.pull.requestedAt }}
              dailyUpdates={repo.dailyUpdates}
            />
            <ExternalIconButton
              href={`https://github.com/${nameWithOwner}`}
              label="Open on GitHub"
              icon={<FaGithub aria-hidden />}
            />
          </ActionRow>
        </ActionsContainer>
        <DetailsContainer>
          <div className="flex flex-col gap-1.5">
            <ProfileListItem
              value={owner}
              url={ownerPath}
              prefix={repo.isInOrganization ? 'Organization: ' : 'Owner: '}
              Icon={repo.isInOrganization ? Building2 : UserRound}
            />
            <ProfileListItem value={language} url={languageUrl} Icon={Code} />
            <ProfileListItem
              value={
                <StarCount
                  stars={stars}
                  githubStars={repo.starsCheck?.githubStars}
                  notCounted={repo.starsCheck?.notCounted}
                  numberClassName="font-mono tabular-nums"
                  suffix=" stars"
                />
              }
              Icon={Star}
            />
            {!!gainedThisMonth && (
              <ProfileListItem
                value={
                  <>
                    <span className="font-mono tabular-nums">
                      {gainedThisMonth > 0 ? '+' : ''}
                      {gainedThisMonth.toLocaleString('en-US')}
                    </span>{' '}
                    this month
                  </>
                }
                Icon={gainedThisMonth > 0 ? TrendingUp : TrendingDown}
              />
            )}
            {!!createdAt && (
              <ProfileListItem value={`Created ${SHORT_DATE.format(new Date(createdAt))}`} Icon={CalendarDays} />
            )}
            {!!readAt && (
              <ProfileListItem value={`Star history read ${SHORT_DATE.format(new Date(readAt))}`} Icon={Timer} />
            )}
          </div>
        </DetailsContainer>
        {badgeRow}
      </LeftColumnContainer>
      <section className="flex min-w-0 flex-col gap-6">{children}</section>
    </PageContainer>
  );
};
