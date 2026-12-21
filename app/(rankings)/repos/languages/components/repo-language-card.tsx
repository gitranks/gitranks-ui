import { Package, Star } from 'lucide-react';
import type { FC } from 'react';

import { LanguageCardStat } from './language-card-stat';
import { RepoLink } from '@/components/rankings/repo-link';
import { Link } from '@/components/shared/link/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getRepoLanguageRankingPath } from '@/lib/repo/repo-paths';
import type { RepoLanguagesQuery } from '@/types/generated/operations';
import { formatNumberShort } from '@/utils/format-number-short';

type RepoLanguageCardProps = {
  data: RepoLanguagesQuery['repoLanguages'][number];
};

export const RepoLanguageCard: FC<RepoLanguageCardProps> = ({ data }) => {
  const { language, repos, stars, topRepo } = data;

  return (
    <Card className="grow gap-4">
      <CardHeader>
        <CardTitle>
          <Link href={getRepoLanguageRankingPath(language)}>{language ?? 'No language'}</Link>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-3 divide-x px-2">
        <LanguageCardStat
          value={
            <>
              <Package className="size-4" />
              {formatNumberShort(repos)}
            </>
          }
          label="repositories"
        />
        <LanguageCardStat
          value={
            <>
              <Star className="size-4" />
              {formatNumberShort(stars)}
            </>
          }
          label="stars"
        />
        <LanguageCardStat
          value={
            topRepo ? (
              <RepoLink
                nameWithOwner={topRepo.nameWithOwner}
                ownerAvatarUrl={topRepo.ownerAvatarUrl}
                size={20}
                className="font-semibold text-sm min-w-0 [&>span]:truncate"
              />
            ) : null
          }
          label="leader"
        />
      </CardContent>
    </Card>
  );
};
