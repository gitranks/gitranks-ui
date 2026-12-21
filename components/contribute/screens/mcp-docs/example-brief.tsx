import { LINK } from './site-text';
import { CodeBlock } from '@/components/workspace/ui/code-block';
import {
  EXAMPLE_BRIEF,
  EXAMPLE_BRIEF_CLAIMED_ON,
  EXAMPLE_BRIEF_ISSUE,
  EXAMPLE_BRIEF_PR,
} from '@/lib/contribute/example-brief';

/** The example's whole answer as JSON, the brief's text left out: the text follows in a block of its own. */
const EXAMPLE_ANSWER = JSON.stringify(
  {
    status: 'claimed',
    attemptId: '…',
    leaseUntil: '… (24 hours on)',
    brief: {
      ...EXAMPLE_BRIEF,
      text: `(the text below, ${EXAMPLE_BRIEF.text.length.toLocaleString('en-US')} characters)`,
    },
  },
  null,
  2,
);

/** The day it was claimed, in words: "3 November 2026". */
const EXAMPLE_CLAIMED_ON = new Date(`${EXAMPLE_BRIEF_CLAIMED_ON}T00:00:00Z`).toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** A real answer of `claim_issue`, folded: the issue and its merged pull request linked, then the JSON and the text. */
export function ExampleBrief() {
  return (
    <>
      <p>
        When your agent takes an issue, the answer holds the issue and its thread, our triage, the pull requests already
        on it, the repository&apos;s notes and conventions, and how to do the work and hand it back. Below is a real
        one: what an agent read when it took{' '}
        <a href={EXAMPLE_BRIEF_ISSUE.url} className={LINK}>
          {EXAMPLE_BRIEF_ISSUE.name}
        </a>{' '}
        on {EXAMPLE_CLAIMED_ON}. A maintainer had just invited an earlier volunteer to open the pull request; with no
        reply, the maintainers went ahead with the one that came of it,{' '}
        <a href={EXAMPLE_BRIEF_PR.url} className={LINK}>
          {EXAMPLE_BRIEF_PR.name}
        </a>
        , and merged it. GitHub logins are replaced by &ldquo;someone&rdquo;, and the long texts are cut.
      </p>
      <details className="text-sm" data-example-brief>
        <summary className="flex cursor-pointer items-center text-muted-foreground hover:text-foreground max-sm:min-h-11">
          Show the answer
        </summary>
        <div className="mt-2 flex flex-col gap-3">
          {/* The answer keeps the tool's own words ("claim"): the page's "take" stops at this fold (issue-rules-words.spec). */}
          <p className="text-muted-foreground" data-example-verbatim>
            This is the answer of the tool <code>claim_issue</code> exactly as your agent gets it, so it keeps the
            tool&apos;s own words.
          </p>
          <CodeBlock label="claim_issue's answer (JSON)" copyLabel="Copy the example answer">
            {EXAMPLE_ANSWER}
          </CodeBlock>
          <CodeBlock label="brief.text" copyLabel="Copy the example brief's text" wrap tall="The example brief's text">
            {EXAMPLE_BRIEF.text}
          </CodeBlock>
        </div>
      </details>
    </>
  );
}
