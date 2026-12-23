'use client';

import { type ReactNode, useId } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { withoutDraftMarks } from '@/lib/workspace/pull-request/pr-conventions';
import { titleHasPrefix, withPrefix } from '@/lib/workspace/pull-request/pull-request-approve';
import { PR_TITLE_MAX } from '@/lib/workspace/session/attempt-format';

/**
 * Approve's title, with one line under it while it is not what the project asks for: the prefix it wants, added by one
 * button, or what the title breaks of the project's rule.
 */
export function ApproveTitle({
  title,
  prefix,
  broken,
  onTitle,
}: {
  title: string;
  prefix: string | null;
  /** What the title breaks of the rule; one that blocks the send marks the field too. */
  broken: { text: string; blocks: boolean } | null;
  onTitle: (title: string) => void;
}) {
  const id = useId();
  const needsPrefix = !!prefix && !titleHasPrefix(title, prefix);
  let line: ReactNode = null;
  if (needsPrefix) {
    line = (
      <>
        <span>
          This project wants a title to start with <b className="font-semibold">{prefix}</b>
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 px-2.5 text-xs max-sm:min-h-11"
          onClick={() => onTitle(withPrefix(title, prefix))}
        >
          Add “{prefix}”
        </Button>
      </>
    );
  } else if (broken) line = <span className="min-w-0 break-words">{broken.text}</span>;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={`${id}-title`} className="text-sm font-semibold text-foreground">
        Title
      </label>
      <Input
        id={`${id}-title`}
        value={title}
        maxLength={PR_TITLE_MAX}
        onChange={(event) => onTitle(event.target.value)}
        aria-invalid={needsPrefix || broken?.blocks || !withoutDraftMarks(title) || undefined}
        aria-describedby={line ? `${id}-line` : undefined}
        className="h-10"
      />
      {line ? (
        <div
          id={`${id}-line`}
          className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning-soft-foreground"
          {...(needsPrefix ? { 'data-prefix': '' } : { 'data-title-rule': '' })}
        >
          {line}
        </div>
      ) : null}
    </div>
  );
}
