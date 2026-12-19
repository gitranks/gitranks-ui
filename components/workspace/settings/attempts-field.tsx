import type { ReactNode } from 'react';

/** What the setting says once: it binds both agents, and its range. */
const ATTEMPTS_HELP = 'Both agents count: the hosted agent and your own. From 1 to 3.';

/**
 * Attempts at a time, the row other pages link to (`#attempts`): its input (`children`, described by `${id}-help`) and
 * the line that says both agents share it.
 */
export function AttemptsAtATimeField({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id="attempts" className="scroll-mt-20">
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={id} className="text-sm font-medium">
          Attempts at a time
        </label>
        {children}
        <span id={`${id}-help`} className="text-xs text-muted-foreground">
          {ATTEMPTS_HELP}
        </span>
      </div>
    </div>
  );
}
