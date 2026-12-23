import { BookOpen, Check, ChevronRight, Package } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';

import { RoundDetails } from './round-details';
import { earlierRoundWordsOf, emptyRoundNoteOf, NO_LESSONS_OF_ITS_OWN } from '@/lib/interviews/empty-round';
import type { InterviewPlanMineFieldsFragment } from '@/lib/interviews/graphql/mine.generated';
import {
  interviewLessonPath,
  interviewPlainLessonPath,
  interviewProjectPath,
  interviewRoundAnchor,
} from '@/lib/interviews/paths';
import {
  buildLineOf,
  companyOnlyWordsOf,
  countWordsOf,
  type ItemStanding,
  itemNamesOf,
  itemStandingOf,
  itemsMineOf,
  learnLineOf,
  type RoundSize,
  roundLessonsOf,
  roundProgressWordsOf,
  roundSizeWordsOf,
} from '@/lib/interviews/plan';
import type { InterviewItem, InterviewPlanPage, InterviewRound } from '@/lib/interviews/plan-page';
import { cn } from '@/lib/utils';

/*
 * One round of a plan, in its three sizes: finished, one row; to come, two lines that open in place; the one the
 * person is in, open, with a row for each item. A round with no item is drawn as its facts, with its details: it names
 * the earlier round of its kind that prepares for it (`lib/interviews/empty-round.ts`), or says it has no lessons of
 * its own yet. A round that only the company tells of says so on its card. Whatever its size, the page holds the whole
 * round: what is folded is hidden to the eye alone.
 */

const TITLE = 'm-0 text-base font-semibold';
/** A folded round's head: the whole of it opens the round. */
const SUMMARY =
  'flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-x-4 gap-y-2 rounded-xl px-4.5 outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 group-open/round:hover:bg-transparent [&::-webkit-details-marker]:hidden';

/** "You are here", on the round and on the item it points to. */
export const HereChip = () => (
  <span className="whitespace-nowrap rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-soft-foreground">
    You are here
  </span>
);

/**
 * One item of a round: its name first and where it comes from second, how far the person is, and where it opens (its
 * lesson inside the plan, or a project's page in Build).
 */
function ItemRow({
  item,
  standing,
  here,
  href,
}: {
  item: InterviewItem;
  standing: ItemStanding;
  here: boolean;
  href: Route | null;
}) {
  const { name, from } = itemNamesOf(item);
  const Mark = item.type === 'lessons' ? BookOpen : Package;
  const body = (
    <>
      <span className="text-muted-foreground" title={item.type === 'lessons' ? 'Lessons' : 'A project'}>
        <Mark aria-hidden="true" className="size-4" />
      </span>
      <span className="min-w-0 flex-1 text-sm">
        <span className="font-medium">{name}</span>
        <span className="text-muted-foreground">
          <span aria-hidden="true"> · </span>
          {from}
        </span>
      </span>
      {standing.words && <span className="whitespace-nowrap text-xs text-muted-foreground">{standing.words}</span>}
      {here ? (
        <HereChip />
      ) : (
        standing.kind === 'done' && (
          <span className="text-positive">
            <Check aria-hidden="true" className="size-4" />
            <span className="sr-only">Done</span>
          </span>
        )
      )}
    </>
  );
  const row = 'flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2';
  return (
    <li data-round-item={item.key} data-item-standing={standing.kind} className="border-t first:border-t-0">
      {href ? (
        <Link href={href} className={cn(row, 'hover:bg-accent')}>
          {body}
        </Link>
      ) : (
        <div className={row}>{body}</div>
      )}
    </li>
  );
}

/**
 * What a round with no item says: prepare with what the earlier round of its kind holds, that round's name a link that
 * takes the reader to it on the page; or that it has no lessons of its own yet.
 */
function EmptyRoundWords({ plan, round }: { plan: InterviewPlanPage; round: InterviewRound }) {
  const note = emptyRoundNoteOf(plan.rounds, round);
  if (note?.kind !== 'earlier') return NO_LESSONS_OF_ITS_OWN;
  return (
    <span data-round-earlier={note.round.number}>
      {note.lead}{' '}
      <a href={`#${interviewRoundAnchor(note.round.number)}`} className="text-link hover:underline">
        {earlierRoundWordsOf(note.round)}
      </a>
      .
    </span>
  );
}

export type PlanRoundProps = {
  plan: InterviewPlanPage;
  round: InterviewRound;
  size: RoundSize;
  mine: InterviewPlanMineFieldsFragment | null;
  /** A person with a session whose side of the plan is not known: it was not read yet, or the read failed. */
  unread?: boolean;
};

/** What a round holds: what it checks, a row for each item, and its details with its sources. */
function RoundBody({ plan, round, size, mine, unread }: PlanRoundProps) {
  const items = itemsMineOf(mine);
  const nextItem = size === 'open' && mine?.next?.round === round.key ? mine.next.item : null;
  // A lesson opens inside the plan for the person who is on it; for anyone else it is the plain lesson, so its link is
  // the lesson's own address. While we do not know, it keeps the plan: the lesson asks again before it counts an answer,
  // so nobody on a plan starts a course by mistake.
  const inPlan = mine ? mine.state === 'in_progress' : unread;
  return (
    <>
      {round.checks?.trim() && <p className="m-0 text-sm text-muted-foreground">{round.checks}</p>}
      <ul className="m-0 flex list-none flex-col overflow-hidden rounded-lg border bg-background p-0">
        {round.items.map((item) => {
          const own = items.get(item.key);
          // A part of lessons opens its next lesson; a project opens its page in Build.
          const lesson = item.type === 'lessons' ? (own?.next ?? item.first) : null;
          const href =
            item.type === 'project'
              ? interviewProjectPath(item.project.slug)
              : lesson
                ? inPlan
                  ? interviewLessonPath(lesson, plan.company.slug, plan.slug)
                  : interviewPlainLessonPath(lesson)
                : null;
          return (
            <ItemRow
              key={item.key}
              item={item}
              standing={itemStandingOf(item, own)}
              here={nextItem === item.key}
              href={href}
            />
          );
        })}
      </ul>
      <RoundDetails round={round} sources={plan.sources} company={plan.company} plan={plan.slug} />
    </>
  );
}

/** The words on a round's right while it is folded, and the ones it shows once open. */
function FoldWords({ folded, open }: { folded: string | null; open: string | null }) {
  if (folded === open) return folded && <span className="text-sm text-muted-foreground">{folded}</span>;
  return (
    <>
      {folded && (
        <span className="whitespace-nowrap text-xs text-muted-foreground group-open/round:hidden">{folded}</span>
      )}
      {open && <span className="hidden text-sm text-muted-foreground group-open/round:inline">{open}</span>}
    </>
  );
}

/**
 * A round of the plan, in the size the person's place gives it. A closed or finished round is a fold the browser opens
 * by itself: everything it holds is in the page as the server sends it, for a search engine and a reader without
 * scripts, and only folded away.
 */
export function PlanRound({ plan, round, size, mine, unread }: PlanRoundProps) {
  const sizeWords = roundSizeWordsOf(round);
  const companyOnly = companyOnlyWordsOf(round, plan.sources, plan.company.name);

  if (size === 'facts') {
    return (
      <div data-round-size="facts" className="flex w-full flex-col gap-2 rounded-xl border bg-card px-4.5 py-3.5">
        <div className="flex w-full flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className={TITLE}>{round.title}</h3>
          {sizeWords && <span className="text-sm text-muted-foreground">{sizeWords}</span>}
        </div>
        <span className="text-sm text-muted-foreground">
          {round.checks?.trim() && `${round.checks.trim()} `}
          <EmptyRoundWords plan={plan} round={round} />
        </span>
        {companyOnly && (
          <span data-round-company-only="" className="text-xs text-muted-foreground">
            {companyOnly}
          </span>
        )}
        <RoundDetails round={round} sources={plan.sources} company={plan.company} plan={plan.slug} />
      </div>
    );
  }

  const body = <RoundBody plan={plan} round={round} size={size} mine={mine} unread={unread} />;

  if (size === 'open') {
    return (
      <div
        data-round-size="open"
        className="flex flex-col gap-3 rounded-xl border bg-card p-4.5"
        style={{ boxShadow: 'inset 0 0 0 1px var(--brand-soft-foreground)' }}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className={TITLE}>{round.title}</h3>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {sizeWords && <span className="text-sm text-muted-foreground">{sizeWords}</span>}
            <HereChip />
          </span>
        </div>
        {body}
      </div>
    );
  }

  // How far a round is goes on its head only for a round started out of order: the round "You are here" points to
  // says it on its items.
  const headWords = [sizeWords, roundProgressWordsOf(round, mine)].filter(Boolean).join(' · ') || null;
  // A finished round says what was learned; one that holds only projects says they are built.
  const learned =
    countWordsOf(roundLessonsOf(round), 'lesson learned', 'lessons learned') ?? (round.items.length ? 'built' : null);
  const learn = size === 'closed' ? learnLineOf(round) : '';
  const build = size === 'closed' ? buildLineOf(round) : '';
  return (
    <details data-round-size={size} className="group/round rounded-xl border bg-card">
      <summary className={cn(SUMMARY, size === 'row' ? 'py-3' : 'py-3.5')}>
        <h3 className={cn(TITLE, size === 'row' ? 'min-w-0 flex-1' : 'min-w-0 grow')}>{round.title}</h3>
        <span className="flex items-center gap-2">
          <FoldWords folded={size === 'row' ? learned : headWords} open={headWords} />
          <ChevronRight
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground group-open/round:rotate-90"
          />
        </span>
        {learn && (
          <span className="w-full text-sm group-open/round:hidden">
            <span className="text-muted-foreground">Learn: </span>
            {learn}
          </span>
        )}
        {build && (
          <span className="w-full text-sm group-open/round:hidden">
            <span className="text-muted-foreground">Project: </span>
            {build}
          </span>
        )}
        {size === 'closed' && companyOnly && (
          <span data-round-company-only="" className="w-full text-xs text-muted-foreground group-open/round:hidden">
            {companyOnly}
          </span>
        )}
      </summary>
      <div className="flex flex-col gap-3 px-4.5 pb-4.5">{body}</div>
    </details>
  );
}
