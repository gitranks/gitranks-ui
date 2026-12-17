'use client';

import { useId } from 'react';

import { CodeBlock } from '@/components/workspace/code-block';
import { CopyButton } from '@/components/workspace/copy-button';
import { HEADING } from '@/components/workspace/primitives';
import { AGENT_FIRST_PROMPT, agentPromptLineOf, agentPromptTitleOf } from '@/lib/contribute/agent-prompt';
import { cn } from '@/lib/utils';
import type { ContributeSource } from '@/lib/workspace/click-tracking';

/** Where a page links to the card: "See the prompt" on Contribute home's first box. */
export const AGENT_PROMPT_ANCHOR = 'agent-prompt';

/**
 * The prompt that asks the person's own agent for an issue, to copy: a title that names the agent, one line on where to
 * paste it, the prompt, and one button. Each copy counts from `source`.
 */
export function AgentPromptCard({
  agent,
  source,
  className,
}: {
  /** The own agent's name ("Claude Code"); null or "Your agent" when its client is not known. */
  agent: string | null;
  source: ContributeSource;
  className?: string;
}) {
  const id = useId();
  return (
    <section
      id={AGENT_PROMPT_ANCHOR}
      aria-labelledby={id}
      className={cn('flex scroll-mt-24 flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm sm:p-5', className)}
      data-agent-prompt=""
    >
      <div className="flex flex-col gap-1">
        <h2 id={id} className={cn(HEADING.card, 'm-0')}>
          {agentPromptTitleOf(agent)}
        </h2>
        <p className="m-0 max-w-prose text-sm text-muted-foreground">{agentPromptLineOf(agent)}</p>
      </div>
      {/* The card's one copy control is the button under it. */}
      <CodeBlock label="Prompt for your agent" wrap>
        {AGENT_FIRST_PROMPT}
      </CodeBlock>
      <CopyButton
        text={AGENT_FIRST_PROMPT}
        label="Copy the prompt"
        source={source}
        className="self-start px-4 font-semibold max-sm:w-full"
      />
    </section>
  );
}
