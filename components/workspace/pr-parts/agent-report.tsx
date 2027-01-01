import { Check, CircleAlert, Globe, Lock } from 'lucide-react';
import type { ReactNode } from 'react';

import { RichText } from '@/components/course-kit/blocks/rich-text';
import { cn } from '@/lib/utils';
import type { AgentCheckRow, AgentTone } from '@/lib/workspace/pull-request/agent-checks';

export const TONE_CLASSES: Record<AgentTone, string> = {
  good: 'text-positive',
  warning: 'text-warning',
  plain: 'text-muted-foreground',
};

/** A section's head on Approve: its name, and who sees what it holds (only you, or everyone once it is sent). */
export function ApproveSectionHead({
  id,
  title,
  audience,
}: {
  id: string;
  title: string;
  audience: 'private' | 'public';
}) {
  const Icon = audience === 'private' ? Lock : Globe;
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 id={id} className="m-0 text-xl font-semibold">
        {title}
      </h2>
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground" data-audience={audience}>
        <Icon aria-hidden="true" className="size-3.5" />
        {audience === 'private' ? 'Only you see this' : 'Public on GitHub once you send it'}
      </span>
    </div>
  );
}

/**
 * What your agent did, for the person alone: its own words about the change, and each check it ran with what came of
 * it. Left out when the agent said nothing and ran nothing.
 */
export function AgentReport({
  id,
  summary,
  checks,
  children,
}: {
  id: string;
  summary: string | null;
  checks: AgentCheckRow[];
  /** What follows the checks (a co-author's line, a walkthrough's answers). */
  children?: ReactNode;
}) {
  if (!summary && !checks.length) return null;
  return (
    <section className="flex flex-col gap-3" aria-labelledby={id} data-agent-report="">
      <ApproveSectionHead id={id} title="What your agent did" audience="private" />
      {summary ? (
        <p className="m-0 text-sm leading-relaxed break-words text-foreground">
          <RichText text={summary} />
        </p>
      ) : null}
      {checks.length ? (
        <div className="flex flex-col overflow-hidden rounded-lg border bg-card" data-agent-checks="">
          <span className="border-b bg-muted/50 px-4 py-2 text-xs font-semibold text-foreground">
            How it checked the fix
          </span>
          <ul className="m-0 list-none divide-y p-0">
            {checks.map((check, index) => (
              // The agent's rows never move: the index is the row.
              <li
                key={index}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5"
                data-check-tone={check.tone}
              >
                <code className="min-w-0 font-mono text-xs break-all text-foreground">{check.command}</code>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap',
                    TONE_CLASSES[check.tone],
                  )}
                >
                  {check.tone === 'good' ? (
                    <Check aria-hidden="true" className="size-3.5" />
                  ) : (
                    <CircleAlert aria-hidden="true" className="size-3.5" />
                  )}
                  {check.result}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {children}
    </section>
  );
}
