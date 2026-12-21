'use server';

import { run } from '@/lib/workspace/action-run';
import type { ContributeActionResult } from '@/lib/workspace/errors';
import { SkipIssueDocument } from '@/lib/workspace/graphql/issues.generated';
import { StartContributeIssueDocument } from '@/lib/workspace/graphql/start-page.generated';
import type { IssueStart } from '@/lib/workspace/start/start-refusals';

/** What an issue row does: skip the issue for good, or start it on the hosted agent now. */

export async function skipIssue(issueId: string): Promise<ContributeActionResult<boolean>> {
  return run(SkipIssueDocument, { issueId: String(issueId) }, (data) => data.skipIssue);
}

/** Starts the issue on the hosted agent, as the session's user. The API waits up to 30 seconds for the start. */
export async function startIssue(issueId: string): Promise<ContributeActionResult<IssueStart>> {
  if (typeof issueId !== 'string' || !issueId) return { ok: false, error: 'INVALID' };
  return run(StartContributeIssueDocument, { issueId }, (data) => data.startContributeIssue);
}
