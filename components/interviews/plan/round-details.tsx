'use client';

import { ChevronRight } from 'lucide-react';
import { useState } from 'react';

import { BasisChip } from '@/components/interviews/sources/basis-chip';
import { SourceList } from '@/components/interviews/sources/source-list';
import { WrongForm, WrongLink } from '@/components/interviews/sources/wrong-form';
import type { InterviewSourceFieldsFragment } from '@/lib/interviews/graphql/public.generated';
import { aiWordsOf, companyOnlyWordsOf, minutesWordsOf, roundCountWordsOf, thinWordsOf } from '@/lib/interviews/plan';
import type { InterviewRound } from '@/lib/interviews/plan-page';
import { readOnOf, sourcesOf, sourcesWordsOf } from '@/lib/interviews/sources';

/** How many of a round's sources show before "N more sources". */
const ROUND_SOURCES_SHOWN = 3;

/**
 * "Details and sources" under a round's items, a fold the browser opens in place, so all of it is in the page before
 * that: how many, how long, where it happens, the rule on AI help; who states the facts and the sources with their
 * dates; the line on a thin round or on one only the company tells of; and "This is wrong", whose short form opens in
 * the same place with the round's key.
 */
export function RoundDetails({
  round,
  sources,
  company,
  plan,
}: {
  round: InterviewRound;
  sources: readonly InterviewSourceFieldsFragment[];
  company: { slug: string; name: string };
  plan: string;
}) {
  const [wrong, setWrong] = useState(false);
  const own = sourcesOf(round.sources, sources);
  const readOn = readOnOf(own);
  const facts = [
    ['How many', roundCountWordsOf(round.count)],
    ['How long', minutesWordsOf(round.minutes, round.count)],
    ['Where', round.format?.trim() || null],
    ['AI help', aiWordsOf(round.ai)],
  ].filter((fact): fact is [string, string] => !!fact[1]);
  // The round's notes, and besides them the thin line, or the line on a round only the company tells of.
  const notes = [
    ['notes', round.notes?.trim() || null],
    ['thin', round.thin ? thinWordsOf(round, sources) : null],
    ['company-only', companyOnlyWordsOf(round, sources, company.name)],
  ].filter((note): note is [string, string] => !!note[1]);
  return (
    <details data-round-details={round.key} className="group/details text-sm">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-sm text-xs text-muted-foreground outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 group-open/details:font-semibold group-open/details:text-foreground [&::-webkit-details-marker]:hidden">
        <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 group-open/details:rotate-90" />
        Details and sources
      </summary>
      <div className="mt-3 flex flex-col gap-3 rounded-lg border bg-background p-3">
        {facts.length > 0 && (
          <dl className="m-0 flex flex-col gap-1.5 text-sm">
            {facts.map(([name, value]) => (
              <div key={name} className="flex gap-3">
                <dt className="w-21 flex-none text-muted-foreground">{name}</dt>
                <dd className="m-0">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <BasisChip basis={round.basis} company={company.name} />
          {own.length > 0 && (
            <span className="text-xs text-muted-foreground">
              {sourcesWordsOf(own.length)}
              {readOn && `, read on ${readOn}`}
            </span>
          )}
        </div>
        <SourceList sources={own} company={company.name} shown={ROUND_SOURCES_SHOWN} />
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className="flex flex-col gap-1">
            {notes.map(([kind, words]) => (
              <span key={kind} data-round-note={kind} className="text-xs text-muted-foreground">
                {words}
              </span>
            ))}
          </span>
          <WrongLink open={wrong} onToggle={() => setWrong((was) => !was)} />
        </div>
        {wrong && (
          <WrongForm
            report={{ company: company.slug, plan, fact: round.key }}
            label="What is wrong with this round?"
            frame="line"
            onClose={() => setWrong(false)}
          />
        )}
      </div>
    </details>
  );
}
