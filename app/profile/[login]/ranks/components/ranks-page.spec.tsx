import type { PropsWithChildren } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { type ProfileUser, strongProfile } from '../../__fixtures__/overview';
import { RanksPage } from './ranks-page';
import { RANK_DESCRIPTIONS } from '@/lib/app-consts';
import { UserRankProp } from '@/lib/rankings/ranking.types';

vi.mock('../../components/layout-left-column', () => ({
  LayoutLeftColumn: ({ children }: PropsWithChildren) => children,
}));
vi.mock('../../components/profile-ranking-switcher', () => ({ ProfileRankingSwitcher: () => null }));

const user: ProfileUser = {
  ...strongProfile,
  tiersCountry: strongProfile.tiersGlobal,
  // Stars climbed, contributions fell, followers held.
  rankGlobal: { s: 300, sM: 350, sProvisional: 290, c: 700, cM: 600, cProvisional: 720, f: 900, fM: 900 },
  rankCountry: { s: 30, sM: 25, c: 70, cM: 90, cProvisional: 65, f: 95, fM: 100, fProvisional: 110 },
};

/** What each card says of its place and its change, with the change's arrow icon. */
function cardsOf(isGlobalContext: boolean) {
  const markup = renderToStaticMarkup(
    <RanksPage shareCard={null} user={user} isGlobalContext={isGlobalContext} />,
  ).replaceAll('<!-- -->', '');
  const breakdown = markup.slice(markup.indexOf('Rank breakdown'));
  const starts = [UserRankProp.s, UserRankProp.c, UserRankProp.f].map((prop) =>
    breakdown.indexOf(`>${RANK_DESCRIPTIONS[prop].title}<`),
  );

  return starts.map((start, index) => {
    const card = breakdown.slice(start, starts[index + 1]);
    const text = card.replace(/<[^>]+>/g, '');

    return {
      place: text.match(/Position: (#[\d,]+)/)?.[1],
      change: text.match(/This month change: ([↑↓][\d,]+)/)?.[1],
      icon: card.match(/lucide-trending-(up|down)/)?.[1],
    };
  });
}

describe('RanksPage', () => {
  it('gives each card its own worldwide place and change', () => {
    expect(cardsOf(true)).toEqual([
      { place: '#290', change: '↑60', icon: 'up' },
      { place: '#720', change: '↓120', icon: 'down' },
      { place: '#900', change: undefined, icon: undefined },
    ]);
  });

  it('gives each card its own place and change in the country on the country tab', () => {
    expect(cardsOf(false)).toEqual([
      { place: '#30', change: '↓5', icon: 'down' },
      { place: '#65', change: '↑25', icon: 'up' },
      { place: '#110', change: '↓10', icon: 'down' },
    ]);
  });
});
