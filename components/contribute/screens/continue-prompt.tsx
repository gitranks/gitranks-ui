'use client';

import { useSearchParams } from 'next/navigation';

import { CodeBlock } from '@/components/workspace/ui/code-block';
import { CopyButton } from '@/components/workspace/ui/copy-button';
import {
  CONTINUE_ISSUE_PARAM,
  CONTINUE_ISSUE_PROMPT,
  CONTINUE_PROMPT,
  type ContinueIssue,
  continueIssueOf,
} from '@/lib/contribute/continue-page';

/**
 * The prompt to paste: the one that names the issue `?issue=` carries, else the one that asks for an issue, with the
 * line for naming an issue already picked. Rendered without the query first (the page is static), then with it.
 */
export function ContinuePrompt({ issue }: { issue: ContinueIssue | null }) {
  const prompt = issue?.prompt ?? CONTINUE_PROMPT;
  return (
    <>
      <p className="m-0 text-sm text-muted-foreground" data-continue-named={issue?.name ?? undefined}>
        {issue
          ? `Start your agent in any folder and ask it. It names ${issue.name}: your agent claims it and starts the fix. Nothing reaches GitHub before you approve.`
          : 'Start your agent in any folder and ask it. It shows you the issues picked for you and starts on the one you choose. Nothing reaches GitHub before you approve.'}
      </p>
      {/* The card's one copy control is the button under it. */}
      <CodeBlock label="Prompt for your agent" wrap>
        {prompt}
      </CodeBlock>
      <CopyButton
        text={prompt}
        label="Copy the prompt"
        variant="default"
        source="contribute_continue_copy"
        className="self-start px-4 font-semibold max-sm:w-full"
      />
      {issue ? null : (
        <p className="m-0 border-t pt-3.5 text-sm text-muted-foreground" data-continue-issue="">
          Already picked an issue? Name it:{' '}
          <code className="font-mono text-[13px] text-foreground [overflow-wrap:anywhere]">
            {CONTINUE_ISSUE_PROMPT}
          </code>
        </p>
      )}
    </>
  );
}

/** `ContinuePrompt` with the issue read from the address. */
export function ContinuePromptFromQuery() {
  const params = useSearchParams();
  return <ContinuePrompt issue={continueIssueOf(params.get(CONTINUE_ISSUE_PARAM))} />;
}
