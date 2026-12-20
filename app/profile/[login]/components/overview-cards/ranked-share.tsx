import type { FC } from 'react';

import { formatNumberShort } from '@/utils/format-number-short';

/** The smallest share written, at both ends of a ranking: a smaller one would read "Top 0%" or "Bottom 0%". */
const MIN_SHARE = 0.1;

type RankedShareProps = {
  rank?: number | null;
  /** How many profiles the ranking holds. */
  total: number;
};

/** Where a rank stands among the ranked profiles: "Top 10% of ranked profiles", "Bottom 0.1% of ranked profiles". */
export const RankedShare: FC<RankedShareProps> = ({ rank, total }) => {
  if (!total || !rank) {
    return null;
  }

  const percentage = (rank / total) * 100;
  const isBottom = percentage > 50;
  const share = Math.max(isBottom ? 100 - percentage : percentage, MIN_SHARE);

  return (
    <div className="text-sm">
      {isBottom ? 'Bottom' : 'Top'} {formatNumberShort(share)}% of ranked profiles
    </div>
  );
};
