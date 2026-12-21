import type { FC } from 'react';

import { tierIconShapes } from '@/badge/tier-icon-shapes';
import { TIER_NAMES } from '@/lib/app-consts';
import { cn } from '@/lib/utils';

type TierIconProps = {
  /** 1 (Rookie) to 7 (Legend). */
  tier: number;
  className?: string;
  /** Names the tier for screen readers; leave it off when the tier name is written next to the icon. */
  labelled?: boolean;
};

/** The glyph of a developer tier, drawn in `currentColor`; the same glyph from 12px up. */
export const TierIcon: FC<TierIconProps> = ({ tier, className, labelled = false }) =>
  labelled ? (
    <svg viewBox="0 0 48 48" className={cn('shrink-0', className)} role="img">
      <title>{TIER_NAMES[tier - 1]}</title>
      {tierIconShapes(tier)}
    </svg>
  ) : (
    <svg viewBox="0 0 48 48" className={cn('shrink-0', className)} aria-hidden="true">
      {tierIconShapes(tier)}
    </svg>
  );
