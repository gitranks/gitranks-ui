import { CARD, Mark, SMALL } from './section';
import { Card } from '@/components/ui/card';
import { pluralRaw } from '@/lib/text/words';
import { cn } from '@/lib/utils';
import type { ContributeMaintainerFactsFieldsFragment } from '@/lib/workspace/graphql/maintainer.generated';

/** Our limits, from the numbers Contribute enforces: never typed here. */
export function LimitTiles({ facts }: { facts: ContributeMaintainerFactsFieldsFragment }) {
  const tiles = [
    {
      count: facts.attemptsPerRepo,
      title: facts.attemptsPerRepo === 1 ? 'attempt at a time' : 'attempts at a time',
      text: 'in your repo, across all our users',
    },
    { count: facts.prsPerMonth, title: `PRs in ${facts.monthDays} days`, text: 'at most, in your repo' },
    {
      count: facts.missesMax,
      title: `misses in ${pluralRaw(facts.outDays, 'day', 'days')}`,
      text: `pause your repo for ${pluralRaw(facts.outDays, 'day', 'days')}, with no ask needed`,
    },
    { count: 0, title: 'replies without their OK', text: 'an agent may draft one; the PR’s author approves each' },
    { count: 0, title: 'CI or workflow edits', text: 'nor license files or unrelated lockfiles' },
  ];
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {tiles.map(({ count, title, text }) => (
          <li key={title} data-limit={title} className="flex flex-col gap-1.5 rounded-xl bg-muted/50 p-[18px]">
            <span className="font-mono text-[28px] leading-none font-bold text-primary tabular-nums">{count}</span>
            <strong className="text-sm font-semibold">{title}</strong>
            <span className={SMALL}>{text}</span>
          </li>
        ))}
      </ul>
      <p data-miss="" className={cn(SMALL, '-mt-2')}>
        A miss is a PR with no answer for {pluralRaw(facts.silentDays, 'day', 'days')}, or one closed as wrong, low
        quality or harshly. A merge cancels its own miss. During a pause your repo is out of the shared pool, and
        someone who picked it themselves may still send a PR.
      </p>
    </>
  );
}

export function Checklist({ title, items }: { title: string; items: (string | false)[] }) {
  return (
    <Card className={cn(CARD, 'gap-2.5')}>
      <strong className="text-[15px] font-semibold">{title}</strong>
      <ul className="flex flex-col gap-2.5">
        {items
          .filter((item): item is string => !!item)
          .map((item) => (
            <li key={item} className="flex gap-2.5 text-sm leading-snug">
              <Mark ok />
              <span>{item}</span>
            </li>
          ))}
      </ul>
    </Card>
  );
}
