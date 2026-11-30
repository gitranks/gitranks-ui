import type { ReactNode } from 'react';

import type { McpStep } from '@/lib/workspace/mcp-setup';

/** A step's text: `**…**` in bold (what the client shows), `` `…` `` in code (what to type). */
function stepTextOf(step: McpStep): ReactNode[] {
  return step
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/)
    .filter(Boolean)
    .map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <span key={i} className="font-semibold">
            {part.slice(2, -2)}
          </span>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8125rem]">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
}

/** A small line under the steps, in the steps' own marks. */
export function SetupNote({ note }: { note: McpStep }) {
  return (
    <p className="text-xs text-muted-foreground" data-setup-note>
      {stepTextOf(note)}
    </p>
  );
}

/** A client's setup steps, numbered, as the connect page shows them under the setup. */
export function SetupSteps({ steps }: { steps: readonly McpStep[] }) {
  return (
    // biome-ignore lint/a11y/noRedundantRoles: Safari drops the list's semantics once its style is gone
    <ol role="list" className="flex flex-col gap-2 text-sm" data-setup-steps>
      {steps.map((step, i) => (
        <li key={step} className="flex gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-5.5 flex-none items-center justify-center rounded-full bg-muted text-xs font-semibold"
          >
            {i + 1}
          </span>
          <span className="pt-px text-foreground/90">{stepTextOf(step)}</span>
        </li>
      ))}
    </ol>
  );
}
