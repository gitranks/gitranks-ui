import { ChevronRightIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { JUST_SKIP, type RowSkipReason, SKIP_HEADING } from '@/lib/workspace/issue/issue-row-menu';

/** The classes of the menu's own parts (`components/ui/dropdown-menu.tsx`), as they are drawn open. */
const BOX = 'bg-popover text-popover-foreground z-50 rounded-md border p-1';
const ITEM = 'relative flex min-h-9 items-center gap-2 rounded-sm px-2 py-1.5 text-sm select-none';
const SEPARATOR = 'bg-border -mx-1 my-1 h-px';

/** One entry above Skip, with its quiet note on the right ("1 of 17 left today"). */
export type OpenRowMenuEntry = { label: string; note?: string | null };

/**
 * A Contribute row's "⋯" drawn open over its list: a menu is a portal, which renders nothing on the server, so the
 * board draws the menu's box with the same entries and classes, under the "⋯" of the row at `top` (pixels from the
 * top of the page's main column). With `reasons`, Skip is open too, its reasons to the menu's left.
 */
export function OpenRowMenu({
  page,
  entries,
  reasons,
  top,
}: {
  page: ReactNode;
  entries: readonly OpenRowMenuEntry[];
  reasons?: readonly RowSkipReason[];
  top: number;
}) {
  return (
    <div className="relative">
      {page}
      <div
        className={`${BOX} absolute right-[max(2.25rem,calc(50%-28rem+2.25rem))] min-w-56 shadow-md`}
        style={{ top }}
        data-open-row-menu=""
      >
        {entries.map((entry, index) => (
          <div key={entry.label} className={`${ITEM} ${index === 0 ? 'bg-accent' : ''}`}>
            {entry.label}
            {entry.note ? <span className="ml-auto pl-4 text-xs text-muted-foreground">{entry.note}</span> : null}
          </div>
        ))}
        {entries.length ? <div className={SEPARATOR} /> : null}
        <div className="relative">
          <div className={`${ITEM} ${reasons ? 'bg-accent text-accent-foreground' : ''}`}>
            Skip
            <ChevronRightIcon aria-hidden="true" className="ml-auto size-4 text-muted-foreground" />
          </div>
          {reasons ? (
            <div className={`${BOX} absolute top-[-5px] right-full mr-2 w-max min-w-52 shadow-lg`}>
              <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">{SKIP_HEADING}</div>
              {reasons.map(({ reason, text }) => (
                <div key={reason} className={ITEM}>
                  {text}
                </div>
              ))}
              <div className={SEPARATOR} />
              <div className={ITEM}>{JUST_SKIP}</div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
