'use client';

import { MoreHorizontal } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { JUST_SKIP, type RowSkipReason, SKIP_HEADING } from '@/lib/workspace/issue-row-menu';
import type { IssueOutReason } from '@/lib/workspace/masked-issue.types';

const ITEM = 'min-h-11 cursor-pointer sm:min-h-9';

/** One entry above Skip: a press, or a link; with a quiet note on its right ("1 of 27 left today"). */
export type RowMenuEntry = {
  key: string;
  label: string;
  note?: string | null;
  disabled?: boolean;
  /** Marks on the entry (a Start's click mark, `data-start-control`): drawn in a portal, it carries its own. */
  attrs?: Readonly<Record<string, string>>;
} & ({ onSelect: () => void; href?: never } | { href: Route; onSelect?: never });

export type IssueRowMenuProps = {
  /** Which issue, for a screen reader: "More for acme/widgets #42". */
  label: string;
  /** The entries above Skip, in their order. */
  entries: readonly RowMenuEntry[];
  /** Skip's reasons, in their order; "Just skip it" comes after them. None: "Just skip it" alone, with no sub-menu. */
  reasons: readonly RowSkipReason[];
  /** A skip, with its reason or none: the row says it is skipped at once. */
  onSkip: (reason: IssueOutReason | null) => void;
  disabled?: boolean;
};

/**
 * A Contribute row's one control, the quiet "⋯": its entries (Start, Fix it and teach me; or See the full issue), then
 * Skip, which opens the reasons with "Just skip it" last. A reason or "Just skip it" skips at once, with no dialog.
 */
export function IssueRowMenu({ label, entries, reasons, onSkip, disabled = false }: IssueRowMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <Button
          type="button"
          variant="ghost"
          className="size-10 flex-none p-0 text-muted-foreground max-sm:size-11"
          data-row-menu=""
        >
          <MoreHorizontal aria-hidden="true" className="size-4" />
          <span className="sr-only">More for {label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        {entries.map((entry) =>
          entry.href ? (
            <DropdownMenuItem key={entry.key} asChild className={ITEM} disabled={entry.disabled}>
              <Link href={entry.href} prefetch={false} data-menu-entry={entry.key} {...entry.attrs}>
                {entry.label}
              </Link>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              key={entry.key}
              className={ITEM}
              disabled={entry.disabled}
              onSelect={entry.onSelect}
              data-menu-entry={entry.key}
              {...entry.attrs}
            >
              {entry.label}
              {entry.note ? <span className="ml-auto pl-4 text-xs text-muted-foreground">{entry.note}</span> : null}
            </DropdownMenuItem>
          ),
        )}
        {entries.length ? <DropdownMenuSeparator /> : null}
        {reasons.length === 0 ? (
          <DropdownMenuItem className={ITEM} onSelect={() => onSkip(null)} data-skip-reason="">
            {JUST_SKIP}
          </DropdownMenuItem>
        ) : (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className={ITEM} data-menu-entry="skip">
              Skip
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="min-w-52">
              <DropdownMenuLabel className="text-xs text-muted-foreground">{SKIP_HEADING}</DropdownMenuLabel>
              {reasons.map(({ reason, text }) => (
                <DropdownMenuItem
                  key={reason}
                  className={ITEM}
                  onSelect={() => onSkip(reason)}
                  data-skip-reason={reason}
                >
                  {text}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem className={ITEM} onSelect={() => onSkip(null)} data-skip-reason="">
                {JUST_SKIP}
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
