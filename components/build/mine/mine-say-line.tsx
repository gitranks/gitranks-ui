'use client';

import { useEffect, useRef, useState } from 'react';

import { CONTINUE_SENTENCE } from '@/lib/build/mine';

/** How long the copy button reads "Copied". */
const COPIED_MS = 1500;

/** The one sentence to say in the agent, with Copy: a build moves in the agent, so this is its button. */
export function SayLine() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTINUE_SENTENCE);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="flex flex-col gap-1.5" data-build-say>
      <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/50 px-3 py-2">
        <code className="min-w-0 truncate font-mono text-[13px]">{CONTINUE_SENTENCE}</code>
        <button
          type="button"
          onClick={copy}
          className="inline-flex shrink-0 items-center justify-center rounded-md border bg-background px-2 py-0.5 text-xs font-medium shadow-xs hover:bg-accent max-sm:min-h-11 max-sm:px-3"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
        <span role="status" aria-live="polite" className="sr-only">
          {copied ? 'Copied' : ''}
        </span>
      </div>
      <p className="m-0 text-xs text-muted-foreground">
        Say this in your agent, in the folder of a build, to go on with it. In any chat, on any machine.
      </p>
    </div>
  );
}
