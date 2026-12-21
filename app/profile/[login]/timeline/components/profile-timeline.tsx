import { compareDesc, format, parseISO } from 'date-fns';
import { ArrowRight } from 'lucide-react';
import type { FC } from 'react';

import { Timeline, TimelineDescription, TimelineItem, TimelineTime } from '@/app/profile/[login]/components/timeline';
import { ProfileSection } from '@/components/shared/profile-card';
import { describeRemovedRepos } from '@/lib/profile/describe-removed-repos';
import type {
  ChangeItemType,
  ChangeSetItemType,
  SocialAccountChangeItem,
  TimelineItemType,
} from '@/lib/profile/profile-timeline.types';
import { isObject } from '@/utils/is-object';
import { splitCamelCase } from '@/utils/split-camelcase';

type ProfileTimelineProps = {
  /** As the API sends it: `changes` is JSON, read as `TimelineItemType['changes']` (see the read below). */
  timeline: { createdAt: string; changes: unknown }[] | null | undefined;
  firstSeenAt?: string | null;
};

type ProfileTimelineDescriptionProps = {
  type: string;
  changeset: ChangeSetItemType;
};

const parseChangesetItem = (changesetItem: ChangeItemType) => {
  if (isObject<NonNullable<SocialAccountChangeItem>>(changesetItem)) {
    if (changesetItem.totalCount) {
      return changesetItem.nodes
        ?.map((account) => `${account.provider?.toLowerCase()}: ${account.displayName}`)
        .join('; ');
    }

    if ('name' in changesetItem) {
      return `${changesetItem.name}`;
    }
  }

  if (typeof changesetItem === 'number') {
    return changesetItem.toLocaleString('en-US');
  }

  if (!changesetItem) {
    return null;
  }

  return String(changesetItem);
};

const ProfileTimelineDescription: FC<ProfileTimelineDescriptionProps> = ({ type, changeset }) => {
  const before = type === 'repoRemoved' ? describeRemovedRepos(changeset) : parseChangesetItem(changeset.b);
  const after = parseChangesetItem(changeset.a);

  if (type === 'avatarUrl') {
    return (
      <div className="flex gap-2">
        <span>Avatar:</span>
        <span>changed</span>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <span className="shrink-0">{`${splitCamelCase(type)}:`}</span>
      <span>
        {!!before && (
          <span className="opacity-50">
            {before} {!after && type !== 'repoRemoved' && '(removed)'}
          </span>
        )}
        {!!before && !!after && <ArrowRight size={12} className="inline" />} {after}
      </span>
    </div>
  );
};

export const ProfileTimeline: FC<ProfileTimelineProps> = ({ timeline, firstSeenAt }) => {
  if (!timeline?.length) {
    return null;
  }

  const sortedTimeline = timeline.toSorted((a, b) => compareDesc(parseISO(a.createdAt), parseISO(b.createdAt)));

  return (
    <ProfileSection id="latest-updates" title="Latest updates" className="max-w-2xl">
      <Timeline>
        {sortedTimeline.map((item) => {
          const formatted = format(parseISO(item.createdAt), 'dd MMM yyyy');
          return (
            <TimelineItem key={item.createdAt}>
              <TimelineTime>{formatted}</TimelineTime>
              <TimelineDescription>
                {/* Unchecked JSON: null `changes` or a null changeset shows nothing; a string's characters are skipped. */}
                {Object.entries((item.changes ?? {}) as TimelineItemType['changes'])
                  .filter(([, changeset]) => !!changeset && (!!changeset.a || !!changeset.b))
                  .map(([type, changeset]) => (
                    <ProfileTimelineDescription key={type} type={type} changeset={changeset} />
                  ))}
              </TimelineDescription>
            </TimelineItem>
          );
        })}
        {!!firstSeenAt && (
          <TimelineItem>
            <TimelineTime>{format(parseISO(firstSeenAt), 'dd MMM yyyy')}</TimelineTime>
            <TimelineDescription>First seen</TimelineDescription>
          </TimelineItem>
        )}
      </Timeline>
    </ProfileSection>
  );
};
