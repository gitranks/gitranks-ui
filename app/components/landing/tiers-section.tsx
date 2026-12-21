import type { CSSProperties } from 'react';

import { LandingSection } from './landing-ui';
import { TIER_FRACTIONS, TIER_NAMES } from '@/app/app.consts';
import { TierIcon } from '@/components/tier-icon/tier-icon';

// Literal class names so Tailwind generates them.
const TIER_BAR_CLASSES = ['bg-tier-1', 'bg-tier-2', 'bg-tier-3', 'bg-tier-4', 'bg-tier-5', 'bg-tier-6', 'bg-tier-7'];
const TIER_TEXT_CLASSES = [
  'text-tier-1',
  'text-tier-2',
  'text-tier-3',
  'text-tier-4',
  'text-tier-5',
  'text-tier-6',
  'text-tier-7',
];

export const percent = (fraction: number) => `${Math.round(fraction * 100)}%`;

export const TiersSection = () => (
  <LandingSection
    id="tiers"
    eyebrow="Tiers"
    title="From Rookie to Legend"
    intro="Every ranked profile lands in one of seven tiers, each split into five levels. The share of profiles in each tier is fixed; the cut-offs move every Monday."
  >
    <ol className="grid grid-cols-1 gap-2 sm:grid-cols-7 sm:items-end sm:gap-3">
      {TIER_NAMES.map((name, index) => (
        <li key={name} className="flex items-center gap-3 sm:flex-col-reverse sm:items-stretch sm:gap-2">
          <span
            className={`${TIER_BAR_CLASSES[index]} block h-2 w-16 shrink-0 rounded-full sm:h-(--bar) sm:w-auto sm:rounded-md`}
            style={{ '--bar': `${24 + index * 16}px` } as CSSProperties}
          />
          <span className="flex items-baseline gap-2 sm:flex-col sm:gap-0">
            <span className={`inline-flex items-center gap-1.5 font-semibold ${TIER_TEXT_CLASSES[index]}`}>
              <TierIcon tier={index + 1} className="size-4" />
              {name}
            </span>
            <span className="text-xs text-muted-foreground">
              {index === 0 ? 'Bottom' : index === TIER_NAMES.length - 1 ? 'Top' : 'Next'}{' '}
              {percent(TIER_FRACTIONS[index])}
            </span>
          </span>
        </li>
      ))}
    </ol>
  </LandingSection>
);
