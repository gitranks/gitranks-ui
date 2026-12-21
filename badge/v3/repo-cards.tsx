import { fetchAvatars } from './avatars';
import { Avatar, CardFrame, Line, Num, sparkPaths, Words } from './card-frame';
import { Bar, dot, Stat } from './card-parts';
import type { BadgeParams } from './catalogue.types';
import { contributorCount } from './contributors';
import type { Drawing } from './drawing';
import type { RepoFacts } from './facts';
import { formatCompact, formatFull, topShare } from './format';
import { TierGlyph } from './glyphs';
import { goalText } from './goals';
import { monthKeysOf } from './month';
import { bestCompletedMonth } from './race';
import { tierColor, toneColor } from './schemes';
import { REPO_TIER_NAMES, TIER_NAMES } from '@/lib/app-consts';

/** "Legends", "Elites"; "Skilled" stays as it is. */
const tierPlural = (tier: number, count: number) => {
  const name = TIER_NAMES[tier - 1];
  return count === 1 || name === 'Skilled' ? name : `${name}s`;
};

export function repoRankCard(repo: RepoFacts, params: BadgeParams): Drawing | null {
  const rank = repo.rank;
  if (!rank?.s) return null;
  const top = topShare(rank.s, repo.totals.repos);
  const goal = repo.rankGoal;
  return {
    width: 400,
    height: 120,
    draw: (palette) => (
      <CardFrame palette={palette} logo={params.logo} title="rank" name={repo.nameWithOwner} width={400} height={120}>
        <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 10 }}>
          <Num size={22}>#{formatFull(rank.s ?? 0)}</Num>
          <Line color={palette.muted} style={{ marginLeft: 10 }}>
            {repo.totals.repos ? <Words>{`of ${formatCompact(repo.totals.repos)}`}</Words> : null}
            {top ? <Words>{`${repo.totals.repos ? dot : ''}${top}`}</Words> : null}
            {rank.l && rank.language ? (
              <>
                <Words>{`${dot}${rank.language} rank `}</Words>
                <Num color={palette.text}>#{formatFull(rank.l)}</Num>
              </>
            ) : null}
          </Line>
        </div>
        {goal ? (
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: 10 }}>
            <Bar share={repo.stars / (repo.stars + goal.needed)} palette={palette} />
            <Line color={palette.muted} style={{ marginTop: 7 }}>
              <Num color={palette.accent}>{formatFull(goal.needed)}</Num>
              <Words>{` ${goal.needed === 1 ? 'star' : 'stars'} to the ${goalText(goal, 'repo')}`}</Words>
            </Line>
          </div>
        ) : (
          <Line color={palette.muted} style={{ marginTop: 10 }}>
            <Words>{`${formatFull(repo.stars)} stars`}</Words>
          </Line>
        )}
      </CardFrame>
    ),
  };
}

/** Month starts of the last 12 months and today, as one cumulative series. */
function lastYearSeries(repo: RepoFacts): number[] {
  if (!repo.history) return [];
  const points = [...repo.history.points]
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
    .slice(-12)
    .map(({ stars }) => stars);
  return [...points, repo.history.current.stars];
}

export function repoStarsCard(repo: RepoFacts, params: BadgeParams, now: Date): Drawing | null {
  if (!repo.history) return null;
  const series = lastYearSeries(repo);
  // The record is the best completed month, as the month shield's record state reads it.
  const best = bestCompletedMonth(repo.history, monthKeysOf(now).thisKey);
  const gain = repo.gainedThisMonth ?? 0;
  const { line, area } = sparkPaths(series, 366, 34);
  return {
    width: 400,
    height: 120,
    draw: (palette) => (
      <CardFrame palette={palette} logo={params.logo} title="stars" name={repo.nameWithOwner} width={400} height={120}>
        <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 8 }}>
          <Num size={22}>{`${formatFull(repo.history?.current.stars ?? repo.stars)} ★`}</Num>
          <Line color={palette.muted} style={{ marginLeft: 10 }}>
            {gain > 0 ? (
              <>
                <Num color={toneColor('positive', palette.ground, palette.text)}>+{formatFull(gain)}</Num>
                <Words> this month</Words>
              </>
            ) : null}
            {best ? (
              <>
                <Words>{gain > 0 ? `${dot}record ` : 'record month '}</Words>
                <Num color={palette.text}>+{formatFull(best)}</Num>
              </>
            ) : null}
          </Line>
        </div>
        <svg width={366} height={34} viewBox="0 0 366 34" style={{ marginTop: 8 }} aria-hidden="true">
          <path d={area} fill={palette.accent} fillOpacity="0.1" />
          <path d={line} fill="none" stroke={palette.accent} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </CardFrame>
    ),
  };
}

export async function repoStarredByCard(repo: RepoFacts, params: BadgeParams): Promise<Drawing | null> {
  const best = repo.starsBest;
  if (!best || best.total < 1) return null;
  const people = best.top.slice(0, 6);
  const avatars = await fetchAvatars(people.map(({ avatarUrl }) => avatarUrl));
  const counts = best.counts
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.tier - a.tier)
    .slice(0, 2);
  return {
    width: 400,
    height: 140,
    draw: (palette) => (
      <CardFrame
        palette={palette}
        logo={params.logo}
        title="starred by top developers"
        name={repo.nameWithOwner}
        width={400}
        height={140}
      >
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 10 }}>
          <Num size={22}>{formatFull(best.total)}</Num>
          <div style={{ display: 'flex', marginLeft: 14 }}>
            {people.map((person, index) => (
              <div key={index} style={{ display: 'flex', marginLeft: index ? -4 : 0 }}>
                <Avatar src={avatars[index]} size={26} palette={palette} tier={person.tier} border={2} />
              </div>
            ))}
          </div>
        </div>
        <Line color={palette.muted} style={{ marginTop: 10, alignItems: 'center' }}>
          {counts.map(({ tier, count }) => (
            <div
              key={tier}
              style={{ display: 'flex', alignItems: 'center', marginRight: 8, color: tierColor(tier, palette.ground) }}
            >
              <TierGlyph icon={{ kind: 'user-tier', tier }} size={12} color={tierColor(tier, palette.ground)} />
              <Num size={11}>{` ${formatFull(count)}`}</Num>
              <Words>{` ${tierPlural(tier, count)}`}</Words>
            </div>
          ))}
          <Words>developers whose own repos have 1,000+ stars</Words>
        </Line>
      </CardFrame>
    ),
  };
}

export function repoCommunityCard(repo: RepoFacts, params: BadgeParams): Drawing | null {
  const pulse = repo.pulse;
  if (!pulse) return null;
  const countries = contributorCount(repo, 'countries');
  const sibling = repo.siblings?.[0];
  return {
    width: 400,
    height: 140,
    draw: (palette) => (
      <CardFrame
        palette={palette}
        logo={params.logo}
        title="community"
        name={repo.nameWithOwner}
        width={400}
        height={140}
      >
        <div style={{ display: 'flex', marginTop: 12 }}>
          <Stat value={formatFull(pulse.active12)} label="active in 12 mo" palette={palette} />
          {countries !== null ? <Stat value={formatFull(countries)} label="countries" palette={palette} /> : null}
          <Stat value={`+${formatFull(pulse.new12)}`} label="new in 12 mo" palette={palette} />
        </div>
        {sibling ? (
          <Line color={palette.muted} style={{ marginTop: 12 }}>
            <Words>built alongside </Words>
            <Words color={palette.text}>{sibling.nameWithOwner}</Words>
          </Line>
        ) : null}
      </CardFrame>
    ),
  };
}

export function repoTierCard(repo: RepoFacts, params: BadgeParams): Drawing | null {
  const tier = repo.rank?.s ? repo.rank.tier : null;
  if (!tier) return null;
  const levels = repo.tierLevels[tier.tier] ?? 5;
  return {
    width: 400,
    height: 120,
    draw: (palette) => {
      const color = tierColor(tier.tier, palette.ground);
      return (
        <CardFrame palette={palette} logo={params.logo} title="tier" name={repo.nameWithOwner} width={400} height={120}>
          <div style={{ display: 'flex', alignItems: 'center', marginTop: 12 }}>
            <TierGlyph icon={{ kind: 'repo-tier', tier: tier.tier }} size={44} color={color} large />
            <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 12 }}>
              <div style={{ display: 'flex', fontSize: 19, fontWeight: 600, color }}>
                {REPO_TIER_NAMES[tier.tier - 1]}
              </div>
              <div style={{ display: 'flex', color: palette.muted }}>{`level ${tier.level} of ${levels}`}</div>
            </div>
          </div>
        </CardFrame>
      );
    },
  };
}
