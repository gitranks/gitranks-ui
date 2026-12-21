import satori from 'satori';

import { BadgeInline } from './inline';
import { INLINE_BADGE_HEIGHT, TOP_PERCENTILE_TIER_IDX } from './inline.consts';
import {
  InvalidCountryError,
  InvalidScoreError,
  NotFoundError,
  RanksAreNotAvailableError,
  TiersAreNotAvailableError,
} from '@/badge/badge.errors';
import { badgeDataLoader } from '@/badge/badge.loader';
import type { BadgeFetchedData } from '@/badge/badge.types';
import type { BadgeV2Params, BadgeV2ServiceProps } from '@/badge/badge.zod';
import { BadgeMeta, BadgeType } from '@/badge/badge-options.types';
import { getSatoriConfig } from '@/badge/utils/get-satori-config';
import { TIER_NAMES } from '@/lib/app-consts';
import { getNextTierThreshold } from '@/lib/rankings/get-next-tier-threshold';
import { getPercentileRank } from '@/lib/rankings/get-percentile-rank';
import { UserRankProp } from '@/lib/rankings/ranking.types';

const getBadgeLabel = (params: BadgeV2Params) => {
  return params.label;
};

const getBadgeValue = (params: BadgeV2Params, data: BadgeFetchedData) => {
  const { type } = params;
  const { position, score, tierData } = data;

  switch (type) {
    case BadgeType.Position:
      return `#${position.toLocaleString('en-US')}`;
    case BadgeType.Tier: {
      if (!tierData || tierData.notAvailable) {
        return 'N/A';
      }

      if (tierData.notRanked || !tierData.data) {
        return 'Not Ranked';
      }

      return `${TIER_NAMES[tierData.data.tier - 1]} ${tierData.data.level}`;
    }
    case BadgeType.Percentile: {
      const rankPercentile = getPercentileRank(position, tierData?.rankedCount ?? 0);
      if (rankPercentile) {
        return `Top ${rankPercentile}%`;
      }

      return 'N/A';
    }
    case BadgeType.Score:
    default:
      return score.toLocaleString('en-US');
  }
};

const getBadgeMeta = (params: BadgeV2Params, data: BadgeFetchedData) => {
  const { ranking, type, meta } = params;
  const { position, positionM, score, scoreM, tierData, tiers } = data;
  const emoji = ranking === UserRankProp.f ? '👤' : '⭐';

  if (meta === BadgeMeta.None) {
    return;
  }

  if (meta === BadgeMeta.MonthlyChange) {
    let delta: number | undefined;
    switch (type) {
      case BadgeType.Position:
        if (positionM && positionM !== position) {
          delta = positionM - position;
        }
        break;
      case BadgeType.Score:
        if (scoreM && scoreM !== score) {
          delta = score - scoreM;
        }
        break;
    }

    if (delta) {
      return `${delta > 0 ? '+' : ''}${delta.toLocaleString('en-US')} this month`;
    }

    return;
  }

  if (meta === BadgeMeta.Percentile) {
    const rankPercentile = getPercentileRank(position, tierData?.rankedCount ?? 0);

    if (rankPercentile) {
      return `top ${rankPercentile}%`;
    }

    return;
  }

  if (meta === BadgeMeta.GoalNextTier) {
    if (!tierData) {
      return;
    }

    const { threshold, nextTier } = getNextTierThreshold({ tiers, currentTier: tierData.data, score });

    if (threshold) {
      return `${emoji}${threshold.toLocaleString('en-US')} to ${TIER_NAMES[nextTier.tier - 1]} ${nextTier.level}`;
    }

    return;
  }

  if ([BadgeMeta.GoalTop1, BadgeMeta.GoalTop10, BadgeMeta.GoalTop25].includes(meta)) {
    const metaInfo = TOP_PERCENTILE_TIER_IDX[meta];
    const tierData = tiers?.[metaInfo.index];

    if (!tierData) {
      return;
    }

    const threshold = tierData?.minValue - score;

    if (threshold > 0) {
      return `${emoji}${threshold.toLocaleString('en-US')} to ${metaInfo.label}`;
    }
  }
};

/** The developer tier whose glyph leads the value: a tier badge with a tier to name. */
const getBadgeValueTier = (params: BadgeV2Params, data: BadgeFetchedData) => {
  const { tierData } = data;
  if (params.type !== BadgeType.Tier || !tierData || tierData.notAvailable || tierData.notRanked) {
    return;
  }

  return tierData.data?.tier;
};

const getBadgeParts = (params: BadgeV2Params, data: BadgeFetchedData) => {
  const label = getBadgeLabel(params);
  const value = getBadgeValue(params, data);
  const valueTier = getBadgeValueTier(params, data);
  const meta = getBadgeMeta(params, data);

  return { label, value, valueTier, meta };
};

const getTextByParams = async ({ login, params }: BadgeV2ServiceProps) => {
  try {
    const data = await badgeDataLoader(login, params);

    return getBadgeParts(params, data);
  } catch (error) {
    if (error instanceof NotFoundError) {
      return { error: 'Profile not found. Please check GitHub username.' };
    }

    if (error instanceof InvalidScoreError) {
      return { error: 'Insufficient stars/followers. Please reach 5+ to rank.' };
    }

    if (error instanceof InvalidCountryError) {
      return { error: 'Invalid country. Please update GitHub location and refresh.' };
    }

    if (error instanceof RanksAreNotAvailableError) {
      return { error: 'Ranks unavailable. Visit profile page and ensure ranks are visible.' };
    }

    if (error instanceof TiersAreNotAvailableError) {
      return { error: 'Tiers unavailable. Need 100+ ranked profiles.' };
    }

    return { error: 'Unknown error... Could you please open a GitHub issue?' };
  }
};

export type InlineBadgeResult = {
  svg: string;
  /** Set when the badge renders the ERROR state instead of real data. */
  error?: string;
};

/**
 * Renders the badge and reports whether it fell back to the ERROR state.
 * Callers that must not serve an error image (crawlable canonical badges)
 * should branch on `error`; `renderInlineBadge` keeps the legacy svg-only shape.
 */
export async function renderInlineBadgeResult(props: BadgeV2ServiceProps): Promise<InlineBadgeResult> {
  const { labelBgColor, valueBgColor, cornerStyle } = props.params;

  const parts = await getTextByParams(props);

  let label: string | undefined;
  let value: string;
  let valueTier: number | undefined;
  let meta: string | undefined;
  let error: string | undefined;

  if ('error' in parts) {
    label = 'ERROR';
    value = parts.error;
    error = parts.error;
  } else {
    label = parts.label;
    value = parts.value;
    valueTier = parts.valueTier;
    meta = parts.meta;
  }

  const svg = await satori(
    <BadgeInline
      label={label}
      value={value}
      valueTier={valueTier}
      meta={meta}
      labelBgColor={labelBgColor}
      valueBgColor={valueBgColor}
      cornerStyle={cornerStyle}
    />,
    await getSatoriConfig({
      fontOptions: [{ name: 'Verdana', weight: 400 }],
      height: INLINE_BADGE_HEIGHT,
    }),
  );

  return { svg, error };
}

export async function renderInlineBadge(props: BadgeV2ServiceProps): Promise<string> {
  const { svg } = await renderInlineBadgeResult(props);
  return svg;
}
