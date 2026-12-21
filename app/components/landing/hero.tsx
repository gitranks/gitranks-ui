import type { FC } from 'react';

import { SearchProfile } from '../search-profile';
import { Container } from './container';
import type { ExampleRank } from './example-cards';
import { HeroAside } from './hero-aside';
import { HeroSignIn } from './hero-sign-in';
import type { UnsungHero } from '@/lib/unsung-hero/unsung-hero';
import { formatCompact } from '@/utils/format-compact';

type StatItem = { value: string; label: string };

export const Hero: FC<{
  developersRanked?: number | null;
  examples: ExampleRank[];
  hero?: UnsungHero | null;
  stats: StatItem[];
}> = ({ developersRanked, examples, hero = null, stats }) => (
  <section aria-labelledby="hero-title" className="border-b">
    <Container className="grid items-center gap-8 py-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:py-16 lg:gap-12 lg:py-20">
      <div className="flex min-w-0 flex-col gap-5">
        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Open source, ranked.
        </span>
        <h1 id="hero-title" className="text-3xl font-semibold tracking-tight text-balance md:text-4xl lg:text-5xl">
          Where do you rank on GitHub?
        </h1>
        <p className="max-w-prose text-lg text-muted-foreground">
          {developersRanked ? `${formatCompact(developersRanked)} developers` : 'Developers'} ranked by stars,
          contributions and followers. Worldwide, in your country and in every language.
        </p>
        <SearchProfile />
        <HeroSignIn />
      </div>
      <HeroAside examples={examples} hero={hero} />
    </Container>
    {/* Full-width rule, so it matches the section's bottom border. */}
    <div className="border-t">
      <Container>
        <dl className="grid grid-cols-2 gap-y-4 py-6 md:grid-cols-4 md:divide-x">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse items-center gap-0.5 text-center">
              <dt className="text-xs font-medium text-muted-foreground">{stat.label}</dt>
              <dd className="font-mono text-2xl font-semibold tracking-tight tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </div>
  </section>
);
