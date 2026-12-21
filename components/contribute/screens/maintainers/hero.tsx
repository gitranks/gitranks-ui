import { CARD, Mark, MUTED } from './section';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { ContributeMaintainerFactsFieldsFragment } from '@/lib/workspace/graphql/maintainer.generated';

/** The page's sections, in order, as "On this page" lists them; the ids are the sections' in `MaintainersScreen`. */
export const MAINTAINER_SECTIONS = [
  { id: 'how-it-works', title: 'How it works' },
  { id: 'checks', title: 'Checks and limits' },
  { id: 'work-with-us', title: 'Work with us' },
  { id: 'opt-out', title: 'Opt out' },
] as const;

/** Hero A: the AI PRs maintainers are used to, beside a GitRanks PR, then the page's sections. */
export function Hero({ facts }: { facts: ContributeMaintainerFactsFieldsFragment | null }) {
  const bad = [
    'Whatever model is cheapest',
    'Nobody read the change before you did',
    'As many PRs as a script can open',
    'Ignores CONTRIBUTING and your AI policy',
    'A bot answers your review, or nobody does',
  ];
  const good = [
    'An AI agent reads the thread and writes the fix',
    'A person reviewed the change and submitted it',
    facts && `${facts.attemptsPerRepo} at a time in your repo, ${facts.prsPerMonth} in ${facts.monthDays} days at most`,
    'Your rules first: a “no AI” keeps us out',
    'The author approves every reply to your review',
  ].filter((item): item is string => !!item);
  return (
    <section aria-labelledby="maintainers-title" className="flex flex-col gap-6">
      <div className="flex max-w-[52rem] flex-col gap-3.5">
        <span className="text-xs font-semibold tracking-[0.08em] text-primary uppercase">For maintainers</span>
        <h1
          id="maintainers-title"
          className="text-[32px] leading-[1.08] font-bold tracking-tight text-balance md:text-[44px]"
        >
          Not another AI pull-request bot
        </h1>
        <p className="max-w-[40rem] text-base leading-relaxed text-muted-foreground md:text-lg">
          You’ve seen them: a cheap model, nobody reading the diff, twenty PRs in a night. We built GitRanks Contribute
          and GitRanks Learn to be the opposite, and we hold every PR to it.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className={cn(MUTED, 'flex flex-col gap-2.5 p-[22px]')}>
          <span className="text-[13px] font-semibold text-muted-foreground">The AI PRs you’re used to</span>
          <ul className="flex flex-col gap-2.5">
            {bad.map((item) => (
              <li key={item} className="flex gap-2.5 text-[15px] leading-snug">
                <Mark ok={false} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <Card className={cn(CARD, 'gap-2.5 border-primary/40 p-[22px]')}>
          <span className="text-[13px] font-semibold text-primary">A GitRanks PR</span>
          <ul className="flex flex-col gap-2.5">
            {good.map((item) => (
              <li key={item} className="flex gap-2.5 text-[15px] leading-snug">
                <Mark ok />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <nav aria-label="On this page" className="flex flex-wrap items-center gap-x-5 gap-y-1 border-y py-0.5">
        <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">On this page</span>
        {MAINTAINER_SECTIONS.map(({ id, title }, index) => (
          <a
            key={id}
            href={`#${id}`}
            className="inline-flex min-h-11 items-center gap-1.5 px-1 text-sm font-medium whitespace-nowrap hover:underline"
          >
            <span className="font-mono text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
            {title}
            <span aria-hidden="true" className="text-muted-foreground">
              ↓
            </span>
          </a>
        ))}
      </nav>
    </section>
  );
}
