import type { ThemeType } from '@/badge/theme.types';
import type { RankingType } from '@/lib/rankings/ranking.types';
import type { GlobalRankByLoginQuery } from '@/types/generated/operations';

export type BadgeMediumProps = {
  rankingType: RankingType;
  theme: ThemeType;
  data: GlobalRankByLoginQuery['globalRankByLogin'];
};
