import { fetchAvatars } from './avatars';
import { Avatar, CardFrame } from './card-frame';
import { dot } from './card-parts';
import type { BadgeParams } from './catalogue.types';
import { contributorCount } from './contributors';
import type { Drawing } from './drawing';
import { type ContributorsWall, type OrgFacts, type RepoFacts, type UserFacts, wallOf } from './facts';
import { formatFull } from './format';
import { WALL_AVATAR, WALL_COLUMNS, WALL_GAP, WALL_WIDTH, wallLayout } from './wall-layout';

function wallFooter(entity: RepoFacts | UserFacts | OrgFacts, wall: ContributorsWall): string {
  const join = (parts: (string | null)[]) => parts.filter(Boolean).join(dot);
  const countries = entity.kind === 'user' ? null : contributorCount(entity, 'countries');
  const countriesText = countries !== null ? `${formatFull(countries)} countries` : null;
  if (entity.kind === 'repo') {
    return join([entity.pulse ? `${formatFull(entity.pulse.active12)} in 12 mo` : null, countriesText]);
  }
  if (entity.kind === 'org') {
    return join([
      entity.pulse ? `${formatFull(entity.pulse.active12)} active in 12 mo` : null,
      entity.reposCount ? `${formatFull(entity.reposCount)} repos` : null,
      entity.pulse ? `+${formatFull(entity.pulse.new12)} new` : null,
      countriesText,
    ]);
  }
  const legends = wall.entries.filter(({ tier }) => tier === 7).length;
  return join([
    `${formatFull(wall.total)} contributors${entity.wallRepos ? ` across ${formatFull(entity.wallRepos)} repos` : ''}`,
    legends ? `${formatFull(legends)} ${legends === 1 ? 'Legend' : 'Legends'}` : null,
  ]);
}

export async function contributorsWall(
  entity: RepoFacts | UserFacts | OrgFacts,
  params: BadgeParams,
): Promise<Drawing | null> {
  const wall = wallOf(entity, params.order);
  if (!wall || wall.entries.length < 3) return null;
  const { shown, more, height } = wallLayout(wall, params.rows);
  const avatars = await fetchAvatars(shown.map(({ avatarUrl }) => avatarUrl));
  const name = entity.kind === 'repo' ? entity.nameWithOwner : entity.login;
  const title =
    params.order === 'newest'
      ? entity.kind === 'repo'
        ? 'newest among top contributors'
        : 'newest contributors'
      : params.order === 'contributions'
        ? 'contributors by contributions'
        : 'contributors';
  const gridWidth = WALL_COLUMNS * WALL_AVATAR + (WALL_COLUMNS - 1) * WALL_GAP;
  const footer = wallFooter(entity, wall);

  return {
    width: WALL_WIDTH,
    height,
    draw: (palette) => (
      <CardFrame
        palette={palette}
        logo={params.logo}
        title={title}
        name={name}
        width={WALL_WIDTH}
        height={height}
        scale={1.5}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', width: gridWidth }}>
            {shown.map((person, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  marginRight: index % WALL_COLUMNS === WALL_COLUMNS - 1 ? 0 : WALL_GAP,
                  marginTop: index >= WALL_COLUMNS ? WALL_GAP : 0,
                }}
              >
                <Avatar
                  src={avatars[index]}
                  size={WALL_AVATAR}
                  palette={palette}
                  tier={params.tiers ? person.tier : null}
                />
              </div>
            ))}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginTop: 16,
            fontSize: 13,
            color: palette.muted,
          }}
        >
          <div style={{ display: 'flex' }}>{footer}</div>
          {more ? (
            <div style={{ display: 'flex', marginTop: 4 }}>{`and ${formatFull(more)} more on GitRanks`}</div>
          ) : null}
        </div>
      </CardFrame>
    ),
  };
}
