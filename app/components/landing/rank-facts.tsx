import type { FC } from 'react';

import { RankDelta } from '@/components/rankings/rank-delta';
import { TierChip } from '@/components/rankings/tier-chip';
import { StarTotalCount } from '@/components/shared/star-count';
import { getPercentileRank } from '@/lib/rankings/get-percentile-rank';
import type { RankCardEntry, RankingKey } from '@/lib/rankings/rank-card.types';
import { formatFull } from '@/utils/format-compact';

export const RANKING_LABELS: Record<RankingKey, { tab: string; title: string; unit: string }> = {
  s: { tab: 'Stars', title: 'Stars rank', unit: 'stars' },
  c: { tab: 'Contributions', title: 'Contributor rank', unit: 'contribution stars' },
  f: { tab: 'Followers', title: 'Followers rank', unit: 'followers' },
};

/** One ranking's facts as both hero cards show them: the position, its change, the tier, the percentile, the total. */
export const RankFacts: FC<{ entry: RankCardEntry; ranking: RankingKey }> = ({ entry, ranking }) => {
  // As the profile's summary: no count that is older than the place.
  const counted = !!entry.rankedCount && !!entry.position && entry.rankedCount >= entry.position;
  const percentile = getPercentileRank(entry.position, entry.rankedCount ?? undefined);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-mono text-4xl font-semibold tracking-tight tabular-nums">
          #{formatFull(entry.position)}
        </span>
        {counted && <span className="opacity-80">of {formatFull(entry.rankedCount)}</span>}
        <RankDelta current={entry.position} previous={entry.previous} className="font-mono" />
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        {entry.tier && <TierChip tier={entry.tier} />}
        {percentile !== null && <span>Top {percentile}%</span>}
        <span className="font-mono tabular-nums">
          {ranking === 's' && typeof entry.value === 'number' && entry.notCounted ? (
            <StarTotalCount stars={entry.value} notCounted={entry.notCounted} />
          ) : (
            formatFull(entry.value)
          )}{' '}
          {RANKING_LABELS[ranking].unit}
        </span>
      </div>
    </div>
  );
};
