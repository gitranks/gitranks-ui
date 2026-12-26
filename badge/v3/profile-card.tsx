import { fetchAvatar } from './avatars';
import { Avatar, CardFrame, Num } from './card-frame';
import { dot, Stat } from './card-parts';
import { isUserRankedIn, rankPropOf, userLanguageOf, userRanksIn } from './catalogue';
import type { BadgeParams } from './catalogue.types';
import type { Drawing } from './drawing';
import type { UserFacts } from './facts';
import { formatCompact, formatFull, topShare } from './format';
import type { By } from './types';
import { rankInfo } from '@/lib/rankings/rank-info';
import { UserRankProp } from '@/lib/rankings/ranking.types';

export async function userProfileCard(user: UserFacts, params: BadgeParams): Promise<Drawing | null> {
  const by: By | null = isUserRankedIn(user, 'stars', 'global')
    ? 'stars'
    : isUserRankedIn(user, 'contributions', 'global')
      ? 'contributions'
      : null;
  if (!by) return null;
  const prop = rankPropOf(by);
  const rank = rankInfo(user.rankGlobal, prop)?.rank ?? 0;
  const total = user.tiersGlobal?.users[prop] ?? null;
  const top = topShare(rank, total);
  const avatar = await fetchAvatar(user.avatarUrl);

  const stats: { value: string; label: string }[] = [];
  if (by === 'stars' && isUserRankedIn(user, 'contributions', 'global')) {
    const contributions = rankInfo(user.rankGlobal, UserRankProp.c)?.rank;
    if (contributions) stats.push({ value: `#${formatFull(contributions)}`, label: 'contributions' });
  }
  if (user.country && isUserRankedIn(user, by, 'country')) {
    const country = rankInfo(userRanksIn(user, 'country'), prop)?.rank;
    if (country) stats.push({ value: `#${formatFull(country)}`, label: user.country });
  }
  const language = userLanguageOf(user, null);
  if (language?.rank) stats.push({ value: `#${formatFull(language.rank)}`, label: language.name });

  return {
    width: 400,
    height: 140,
    draw: (palette) => (
      <CardFrame palette={palette} logo={params.logo} name={user.login} width={400} height={140}>
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 10 }}>
          <Avatar src={avatar} size={40} palette={palette} />
          <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 12 }}>
            <Num size={22}>#{formatFull(rank)}</Num>
            <div style={{ display: 'flex', color: palette.muted }}>
              {[`by ${by}`, top && total ? `${top} of ${formatCompact(total)}` : null].filter(Boolean).join(dot)}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', marginTop: 10 }}>
          {stats.map(({ value, label }) => (
            <Stat key={label} value={value} label={label} palette={palette} size={15} />
          ))}
        </div>
      </CardFrame>
    ),
  };
}
