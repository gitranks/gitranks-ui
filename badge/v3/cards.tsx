import { CardFrame } from './card-frame';
import { USER_WALL_OFFERED } from './catalogue';
import type { BadgeParams } from './catalogue.types';
import { contributorsChart } from './contributors-chart';
import { contributorsWall } from './contributors-wall';
import { userCountChart } from './count-chart';
import type { Drawing } from './drawing';
import type { EntityFacts } from './facts';
import { orgCard } from './org-card';
import {
  packageCard,
  packageDownloadsCard,
  packageFrameName,
  packageUsedByCard,
  packageUsedByChart,
} from './package-cards';
import { userProfileCard } from './profile-card';
import { repoCommunityCard, repoRankCard, repoStarredByCard, repoStarsCard, repoTierCard } from './repo-cards';

/**
 * The drawing of a card or chart, or `null` when it has never applied to the entity. `star-history` is drawn by its
 * own renderer and never comes here.
 */
export async function prepareDrawing(
  entity: EntityFacts,
  id: string,
  params: BadgeParams,
  now = new Date(),
): Promise<Drawing | null> {
  if (entity.kind === 'repo') {
    switch (id) {
      case 'rank-card':
        return repoRankCard(entity, params);
      case 'stars-card':
        return repoStarsCard(entity, params, now);
      case 'starred-by-card':
        return repoStarredByCard(entity, params);
      case 'community-card':
        return repoCommunityCard(entity, params);
      case 'tier-card':
        return repoTierCard(entity, params);
      case 'contributors-chart':
        return contributorsChart(entity, params);
      case 'contributors-wall':
        return contributorsWall(entity, params);
    }
  }
  if (entity.kind === 'user') {
    switch (id) {
      case 'profile-card':
        return userProfileCard(entity, params);
      case 'count-chart':
        return userCountChart(entity, params, now);
      case 'contributors-wall':
        // Hidden for now: the drawing is kept for when developers' own repositories have contributor analytics.
        return USER_WALL_OFFERED ? contributorsWall(entity, params) : null;
    }
  }
  if (entity.kind === 'org') {
    switch (id) {
      case 'org-card':
        return orgCard(entity, params);
      case 'contributors-chart':
        return contributorsChart(entity, params);
      case 'contributors-wall':
        return contributorsWall(entity, params);
    }
  }
  if (entity.kind === 'package') {
    switch (id) {
      case 'used-by-card':
        return packageUsedByCard(entity, params);
      case 'downloads-card':
        return packageDownloadsCard(entity, params);
      case 'package-card':
        return packageCard(entity, params);
      case 'used-by-chart':
        return packageUsedByChart(entity, params);
    }
  }
  return null;
}

/** The entity at the right of a card's eyebrow: a login, `owner/name`, or "npm · react". */
export const frameNameOf = (entity: EntityFacts) =>
  entity.kind === 'repo' ? entity.nameWithOwner : entity.kind === 'package' ? packageFrameName(entity) : entity.login;

/** The drawing a card or chart shows where it has never applied: its frame and "not yet". */
export function notYetDrawing(
  title: string,
  name: string,
  size: { width: number; height: number },
  logo: boolean,
): Drawing {
  const scale = size.width >= 800 ? 1.5 : 1;
  return {
    ...size,
    draw: (palette) => (
      <CardFrame
        palette={palette}
        logo={logo}
        title={title}
        name={name}
        width={size.width}
        height={size.height}
        scale={scale}
      >
        <div
          style={{
            display: 'flex',
            flexGrow: 1,
            alignItems: 'center',
            justifyContent: 'center',
            color: palette.muted,
            fontSize: 13 * scale,
          }}
        >
          not yet on GitRanks
        </div>
      </CardFrame>
    ),
  };
}
