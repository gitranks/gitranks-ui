import { fetchAvatar } from './avatars';
import { Avatar, CardFrame, Line, Num, Words } from './card-frame';
import { dot } from './card-parts';
import type { BadgeParams } from './catalogue.types';
import { contributorCount } from './contributors';
import type { Drawing } from './drawing';
import type { OrgFacts } from './facts';
import { formatCompact, formatFull, topShare } from './format';

export async function orgCard(org: OrgFacts, params: BadgeParams): Promise<Drawing | null> {
  const rank = org.rank?.s;
  if (!rank) return null;
  const avatar = await fetchAvatar(org.avatarUrl);
  const top = topShare(rank, org.orgRankTotal);
  const countries = contributorCount(org, 'countries');
  const stats = [
    { value: formatCompact(org.s ?? 0), label: 'stars' },
    ...(org.pulse ? [{ value: formatFull(org.pulse.active12), label: 'active in 12 mo' }] : []),
    ...(countries !== null ? [{ value: formatFull(countries), label: 'countries' }] : []),
  ];
  return {
    width: 400,
    height: 160,
    draw: (palette) => (
      <CardFrame palette={palette} logo={params.logo} name={org.login} width={400} height={160}>
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 8 }}>
          <Avatar src={avatar} size={34} palette={palette} square />
          <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 12 }}>
            <Num size={20}>#{formatFull(rank)}</Num>
            <div style={{ display: 'flex', color: palette.muted }}>
              {['organization', top].filter(Boolean).join(dot)}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 6 }}>
          {org.topRepos.slice(0, 3).map((repo) => (
            <div
              key={repo.nameWithOwner}
              style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, lineHeight: 1.35 }}
            >
              <div
                style={{
                  display: 'block',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: 260,
                }}
              >
                {repo.nameWithOwner}
              </div>
              <Num color={palette.muted}>{repo.rank ? `#${formatFull(repo.rank)}` : '–'}</Num>
            </div>
          ))}
        </div>
        <Line color={palette.muted} style={{ marginTop: 8 }}>
          {stats.map(({ value, label }, index) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center' }}>
              <Num color={palette.text}>{`${index ? '  ' : ''}${value}`}</Num>
              <Words>{` ${label}`}</Words>
            </div>
          ))}
        </Line>
      </CardFrame>
    ),
  };
}
