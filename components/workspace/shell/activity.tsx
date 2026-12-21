'use client';

import { Check, ChevronDown } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { createContext, type ReactNode, useContext, useEffect, useId, useRef, useState } from 'react';

import { cn } from '@/lib/utils';
import type {
  ContributeActivityFieldsFragment,
  ContributeActivityItemFieldsFragment,
} from '@/lib/workspace/graphql/activity.generated';
import {
  ACTIVITY_STARTED_EVENT,
  activityTabsOf,
  etaOf,
  isRunning,
  itemsOn,
  labelOf,
  STAGE_TEXT,
  shareOf,
  summaryOf,
  WAIT_TEXT,
} from '@/lib/workspace/shell/activity-format';
import type { ContributeActivityTab } from '@/types/generated/graphql';

/** The repos an item lists before "Show N more". */
const REPOS_SHOWN = 8;

/**
 * What the one poll last read, for the tabs and the bar under them: the work in progress, the count of what needs the
 * user (null: not known, no count shown), and whether the user just started something.
 */
export type WorkspaceLive = {
  activity: ContributeActivityFieldsFragment | null;
  needsYou: number | null;
  announced: boolean;
};
const ActivityContext = createContext<WorkspaceLive>({ activity: null, needsYou: null, announced: false });

/** Tells the poll the user just started something long: it reads at once, and the bar says they can leave the page. */
export function announceActivity() {
  window.dispatchEvent(new Event(ACTIVITY_STARTED_EVENT));
}

/** The one poll's reads (`ChangesProvider`), for the tabs and the bar under them. */
export function ActivityProvider({
  activity,
  needsYou = null,
  announced,
  children,
}: {
  activity: ContributeActivityFieldsFragment | null;
  needsYou?: number | null;
  announced: boolean;
  children: ReactNode;
}) {
  return <ActivityContext.Provider value={{ activity, needsYou, announced }}>{children}</ActivityContext.Provider>;
}

/** What the tabs' poll last read. */
export const useWorkspaceLive = () => useContext(ActivityContext);

/** A small dot on a tab with work in progress on any of the activity's `tab`s it stands for. */
export function ActivityDot({ tab }: { tab: ContributeActivityTab | readonly ContributeActivityTab[] }) {
  const { activity } = useContext(ActivityContext);
  const tabs = typeof tab === 'string' ? [tab] : tab;
  const items = itemsOn(activity, tabs);
  if (!items.length) return null;
  const running = items.some(isRunning);
  return (
    <>
      <span
        aria-hidden="true"
        data-activity-dot={tabs.join(' ')}
        className={cn(
          'ms-1.5 inline-block size-1.5 rounded-full align-middle',
          running ? 'bg-primary motion-safe:animate-pulse' : 'bg-muted-foreground/60',
        )}
      />
      <span className="sr-only">{running ? ' (working)' : ' (waiting)'}</span>
    </>
  );
}

/** The bar under the tabs, on the tab the current work belongs to. */
export function ActivityBar() {
  const { activity, announced } = useContext(ActivityContext);
  const items = itemsOn(activity, activityTabsOf(usePathname()));
  const [now, setNow] = useState<Date | null>(null);

  // The estimates count down on the reader's clock; the server render shows none.
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  // One live region, there before and after the bar, so the start and the end are both said.
  const summary = summaryOf(items);
  const previous = useRef('');
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    if (summary) setFinished(false);
    else if (previous.current) setFinished(true);
    previous.current = summary;
  }, [summary]);
  const status = summary || (finished ? 'All done' : '');

  return (
    <>
      <p className="sr-only" role="status">
        {status}
      </p>
      {items.length ? <ActivityBarView items={items} announced={announced} now={now} /> : null}
    </>
  );
}

/** The bar itself: one quiet line, and the details on a click. */
export function ActivityBarView({
  items,
  announced = false,
  now = null,
  open: initiallyOpen = false,
}: {
  items: ContributeActivityItemFieldsFragment[];
  announced?: boolean;
  now?: Date | null;
  open?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(initiallyOpen);
  const running = items.some(isRunning);
  const first = items[0];
  const share = shareOf(first);
  const eta = now && running ? etaOf(first.expectedAt, now) : null;
  const summary = summaryOf(items);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-4" data-activity-bar={running ? 'running' : 'waiting'}>
      <section
        aria-label="Work in progress"
        className={cn(
          'overflow-hidden rounded-xl border bg-card motion-safe:transition-shadow',
          announced && 'border-primary/40 shadow-sm',
        )}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span aria-hidden="true" className="relative flex size-2.5 shrink-0">
            {announced && running ? (
              <span className="absolute -inset-1.5 rounded-full border-2 border-primary/60 opacity-0 motion-safe:animate-contribute-ring" />
            ) : null}
            {running ? (
              <span className="absolute inset-0 rounded-full bg-primary opacity-0 motion-safe:animate-contribute-pulse" />
            ) : null}
            <span className={cn('relative size-2.5 rounded-full', running ? 'bg-primary' : 'bg-muted-foreground/60')} />
          </span>
          <span className="line-clamp-2 min-w-0 flex-1 font-medium sm:line-clamp-none sm:truncate">{summary}</span>
          {eta ? <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">{eta}</span> : null}
          <span className="shrink-0 text-xs text-muted-foreground">{open ? 'Hide' : 'Details'}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'size-4 shrink-0 text-muted-foreground motion-safe:transition-transform',
              open && 'rotate-180',
            )}
          />
        </button>
        {running ? <ProgressLine share={share} /> : null}
        {announced ? (
          <p className="px-4 pt-2 pb-3 text-xs text-muted-foreground">
            This keeps going in the background, so you can leave this page. Progress shows here and on the tab.
          </p>
        ) : null}
        <div id={id} hidden={!open} className="flex flex-col divide-y border-t">
          {open ? items.map((item) => <ItemDetails key={item.kind} item={item} now={now} />) : null}
        </div>
      </section>
    </div>
  );
}

/** A thin line under the bar: how far the work is, or a slow sweep when it cannot be counted. */
function ProgressLine({ share }: { share: number | null }) {
  return (
    <div aria-hidden="true" className="relative h-0.5 overflow-hidden bg-muted">
      {share === null ? (
        <span className="absolute inset-y-0 left-0 w-1/3 bg-primary/70 motion-safe:animate-navigation-progress motion-reduce:w-full motion-reduce:bg-primary/30" />
      ) : (
        <span
          className="absolute inset-y-0 left-0 bg-primary motion-safe:transition-[width] motion-safe:duration-700"
          style={{ width: `${Math.max(4, share * 100)}%` }}
        />
      )}
    </div>
  );
}

/** One item: its line, how far it is, and its repos with where each one is. */
function ItemDetails({ item, now }: { item: ContributeActivityItemFieldsFragment; now: Date | null }) {
  const [all, setAll] = useState(false);
  const eta = now && isRunning(item) ? etaOf(item.expectedAt, now) : null;
  const shown = all ? item.repos : item.repos.slice(0, REPOS_SHOWN);
  const counted =
    isRunning(item) && typeof item.done === 'number' && item.total ? `${item.done} of ${item.total} done` : null;
  const progress = [counted, eta ? `done in ${eta}` : null].filter(Boolean).join(' · ');
  const note =
    item.kind === 'STACK_RESOLVE'
      ? `We're reading the dependency files of your ${item.repos.length === 1 ? 'repo' : `${item.repos.length} repos`}. It usually takes a minute or two, at most 15.`
      : WAIT_TEXT[item.kind];

  return (
    <div className="flex flex-col gap-2 px-4 py-3" data-activity={item.kind}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <span className="text-sm font-medium">{labelOf(item)}</span>
        {progress ? <span className="text-xs text-muted-foreground">{progress}</span> : null}
      </div>
      {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
      {shown.length ? (
        <ul className="flex flex-col gap-1">
          {shown.map((repo) => (
            <li
              key={repo.repositoryId}
              data-stage={repo.stage}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <span className="min-w-0 truncate font-mono text-[12px]">{repo.nameWithOwner}</span>
              <span
                className={cn(
                  'flex shrink-0 items-center gap-1',
                  repo.stage === 'READ' ? 'text-muted-foreground' : 'text-foreground/80',
                )}
              >
                {repo.stage === 'READ' ? <Check aria-hidden="true" className="size-3" /> : null}
                {STAGE_TEXT[repo.stage]}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {item.repos.length > REPOS_SHOWN ? (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => setAll((value) => !value)}
          className="self-start text-xs text-link hover:underline"
        >
          {all ? 'Show fewer' : `Show ${item.repos.length - REPOS_SHOWN} more`}
        </button>
      ) : null}
    </div>
  );
}
