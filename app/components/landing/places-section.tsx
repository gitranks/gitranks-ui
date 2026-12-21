import Link from 'next/link';
import type { FC } from 'react';

import { LandingSection } from './landing-ui';
import { Flag } from '@/components/shared/flag';
import { getLanguageRankingPath } from '@/lib/rankings/get-language-ranking-path';
import type { CountrySummaryQuery, LanguageSummaryQuery } from '@/types/generated/operations';
import { formatCompact } from '@/utils/format-compact';

type CountryRow = CountrySummaryQuery['countrySummary'][number];
type LanguageRow = LanguageSummaryQuery['languageSummary'][number];

const PLACES_ROWS = 5;

export const PlacesSection: FC<{ countries: CountryRow[]; languages: LanguageRow[] }> = ({ countries, languages }) => (
  <LandingSection
    id="places"
    eyebrow="Countries and languages"
    title="Close to home, and in your language"
    intro="Every country and every language has its own leaderboard. Find yours and see who leads it."
  >
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-sm md:p-6">
        <h3 className="font-semibold">Top countries by stars</h3>
        <ol className="flex flex-col divide-y text-sm">
          {countries.slice(0, PLACES_ROWS).map((country) => (
            <li key={country.country} className="flex items-center justify-between gap-3 py-2.5">
              <Link
                href={`/country/${country.country}/stars/1`}
                prefetch={false}
                className="flex min-w-0 items-center gap-2 font-medium hover:underline"
              >
                <Flag flag={country.countryData.flag} />
                <span className="truncate">{country.country}</span>
              </Link>
              <span className="flex shrink-0 items-center gap-4 text-muted-foreground">
                <span className="hidden sm:inline">{formatCompact(country.usersCount)} developers</span>
                <span className="font-mono text-foreground tabular-nums">{formatCompact(country.s)} ★</span>
              </span>
            </li>
          ))}
        </ol>
        <Link href="/countries/stars/1" prefetch={false} className="self-start text-sm text-link underline">
          All countries
        </Link>
      </div>
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-sm md:p-6">
        <h3 className="font-semibold">Top languages by stars</h3>
        <ol className="flex flex-col divide-y text-sm">
          {languages.slice(0, PLACES_ROWS).map((language) => (
            <li key={language.language} className="flex items-center justify-between gap-3 py-2.5">
              <Link
                href={getLanguageRankingPath(language.language, 'global')}
                prefetch={false}
                className="flex min-w-0 items-center gap-2 font-medium hover:underline"
              >
                <i
                  className="inline-block size-2.5 shrink-0 rounded-full"
                  style={{ background: language.languageData?.color ?? 'var(--series-unknown)' }}
                />
                <span className="truncate">{language.language}</span>
              </Link>
              <span className="flex shrink-0 items-center gap-4 text-muted-foreground">
                <span className="hidden sm:inline">{formatCompact(language.usersCount)} developers</span>
                <span className="font-mono text-foreground tabular-nums">{formatCompact(language.score)} ★</span>
              </span>
            </li>
          ))}
        </ol>
        <Link href="/languages/global/score/1" prefetch={false} className="self-start text-sm text-link underline">
          All languages
        </Link>
      </div>
    </div>
  </LandingSection>
);
