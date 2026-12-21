'use client';

import { Eye } from 'lucide-react';
import { useId } from 'react';

import { Counts } from '@/components/shared/diff-lines';
import { Button } from '@/components/ui/button';
import {
  FLAGGED_KIND_LABELS,
  type FlaggedFiles,
  fileAnchorOf,
  fileNameOf,
  flaggedWhyOf,
  noticeHeadOf,
  sizeOf,
} from '@/lib/workspace/pull-request/flagged-files';

/** Opens a file's place in the diff before the link leads there: a long file starts folded. */
const openFile = (id: string) => {
  const target = document.getElementById(id);
  if (target instanceof HTMLDetailsElement) target.open = true;
};

/**
 * Files to look at before sending, in the change's order, each with its kind, what to check, and one button: leave it
 * out of the pull request, or put it back. The button keeps its place; the line under it says it is left out. Each
 * name leads to the file in the diff. `onLeaveOut` absent: the rows show no button (a page that cannot change it).
 * `busy`: the path being saved; `error`: why the last change did not go through, under its row.
 */
export function FlaggedNotice({
  flagged,
  onLeaveOut,
  busy = null,
  disabled = false,
  error = null,
}: {
  flagged: FlaggedFiles;
  onLeaveOut?: (path: string, leftOut: boolean) => void;
  busy?: string | null;
  disabled?: boolean;
  error?: { path: string; text: string } | null;
}) {
  const id = useId();
  const head = noticeHeadOf(flagged.files.length);
  return (
    <div
      role="note"
      aria-labelledby={`${id}-look`}
      className="flex flex-col rounded-lg border border-warning/40 bg-card"
      data-flagged=""
    >
      <div className="flex items-start gap-3 px-4 py-3.5">
        <Eye aria-hidden="true" className="mt-px size-4.5 shrink-0 text-warning" />
        <div className="flex flex-col gap-0.5">
          <h3 id={`${id}-look`} className="m-0 text-sm font-semibold text-foreground">
            {head.title}
          </h3>
          <p className="m-0 text-sm text-muted-foreground">{head.text}</p>
        </div>
      </div>
      {flagged.files.map((file) => {
        const out = flagged.leftOut.includes(file.path);
        const anchor = fileAnchorOf(file.path);
        return (
          <div
            key={file.path}
            className="flex flex-col gap-1.5 border-t py-3 ps-11.5 pe-4"
            data-flagged-file={file.path}
          >
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <a
                href={`#${anchor}`}
                onClick={() => openFile(anchor)}
                className="font-mono text-sm font-medium break-all text-link hover:underline"
              >
                {file.path}
              </a>
              <span className="rounded-full border border-warning/40 bg-warning-soft px-2 py-0.5 text-xs font-medium whitespace-nowrap text-warning-soft-foreground">
                {FLAGGED_KIND_LABELS[file.kind]}
              </span>
              {file.kind === 'binary' ? (
                file.bytes !== null ? (
                  <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">
                    {sizeOf(file.bytes)}
                  </span>
                ) : null
              ) : (
                <Counts added={file.added} removed={file.removed} />
              )}
            </div>
            <p className="m-0 text-sm text-muted-foreground">{flaggedWhyOf(file)}</p>
            {onLeaveOut ? (
              <div className="flex flex-col gap-1.5 pt-1">
                {/* Never `disabled`: a disabled button drops the keyboard's focus to the page's top. */}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="self-start aria-disabled:opacity-50 max-sm:min-h-11"
                  aria-disabled={disabled || busy !== null || undefined}
                  onClick={() => {
                    if (!disabled && busy === null) onLeaveOut(file.path, !out);
                  }}
                >
                  {out ? 'Put it back' : 'Leave it out of the pull request'}
                </Button>
                <p role="status" className="m-0 min-h-0 text-sm text-muted-foreground empty:hidden">
                  {out ? (
                    <>
                      <span aria-hidden="true" className="text-positive">
                        ✓
                      </span>{' '}
                      Left out. The pull request won’t change {fileNameOf(file.path)}.
                    </>
                  ) : null}
                </p>
                {error?.path === file.path ? (
                  <p role="alert" className="m-0 text-sm text-destructive">
                    {error.text}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
