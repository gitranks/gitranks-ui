import { notFound } from 'next/navigation';
import { type FC, useMemo } from 'react';

import { LayoutLeftColumn } from '../../components/layout-left-column';
import { ProfileRankingSwitcher } from '../../components/profile-ranking-switcher';
import NotFound from '../../not-found';
import { buildProfileTabSEO } from '../../seo';
import { JsonLd } from '@/components/infra/json-ld';
import { LanguageRankCard } from '@/components/rankings/rank-card/language-rank-card';
import { ProfileCardsGrid } from '@/components/shared/profile-card';
import type { ShareCard } from '@/lib/profile-share/share-card';
import type { UserLanguage } from '@/types/generated/graphql';
import type { PageProfileLanguagesQuery } from '@/types/generated/operations';

type OverviewPageProps = {
  user: PageProfileLanguagesQuery['user'];
  isGlobalContext?: boolean;
  /** The profile's share picture, for the page's JSON-LD image; null shows the avatar. */
  shareCard: ShareCard | null;
};

export const LanguagesPage: FC<OverviewPageProps> = ({ user, shareCard, isGlobalContext }) => {
  if (!user) {
    notFound();
  }

  const langsWithScore = useMemo(() => {
    return user.sLangs?.filter((lang) => lang.score);
  }, [user]);

  const ranksAreNotReady = useMemo(() => {
    const rankProp = isGlobalContext ? 'rankGlobal' : 'rankCountry';
    const langsWithRank = langsWithScore?.filter((lang) => lang[rankProp]);

    return !!langsWithScore?.length && !langsWithRank?.length;
  }, [langsWithScore, isGlobalContext]);

  const ranksAreNotAvailable = !langsWithScore?.length;

  if (user.fetchingStatus === 'FETCHING' && !user.avatarUrl) {
    // user is being fetched for the first time
    return <NotFound fetchingStatus={user.fetchingStatus} fetchingUpdatedAt={user.fetchingUpdatedAt} />;
  }

  return (
    <LayoutLeftColumn user={user}>
      <JsonLd
        payloads={buildProfileTabSEO('languages', user, shareCard, isGlobalContext ? 'global' : 'country').jsonLd}
      />
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold tracking-tight">Language ranks</h2>
        <ProfileRankingSwitcher countryName={user.country} />
      </div>

      {ranksAreNotReady && (
        <p>
          Your language rankings aren&apos;t ready yet! We&apos;ve just discovered your profile, and language rankings
          are recalculated about every fourth day. Check back soon to see your results.
        </p>
      )}

      {ranksAreNotAvailable ? (
        <p>
          No language rankings yet! We parsed languages from your public repositories, but none have enough stars to
          generate rankings. Once your projects gain stars, we&apos;ll show your top languages here.
        </p>
      ) : (
        <ProfileCardsGrid>
          {langsWithScore?.map((language) => (
            <LanguageRankCard
              key={language.name}
              language={language as UserLanguage}
              isGlobalContext={isGlobalContext}
              country={user.country}
            />
          ))}
        </ProfileCardsGrid>
      )}
    </LayoutLeftColumn>
  );
};
