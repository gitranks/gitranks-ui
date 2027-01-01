import Link from 'next/link';

import { cn } from '@/lib/utils';
import { WORKSPACE_ANCHORS, WORKSPACE_PATHS } from '@/lib/workspace/paths';
import { type LimitCounts, limitWordsOf, OWN_AGENT_LIMIT_LINE } from '@/lib/workspace/start/limit-words';

/**
 * The limit on open pull requests reached, in its one wording (decision 7), with the way to the pull requests and to
 * the limit itself. `ownAgent`: on Contribute's list, that the person's own agent can go on.
 */
export function LimitNotice({
  count,
  limit,
  open,
  ownAgent = false,
  className,
}: LimitCounts & { ownAgent?: boolean; className?: string }) {
  const { lead, rest } = limitWordsOf({ count, limit, open });
  return (
    <p
      role="status"
      data-limit-notice={count}
      className={cn('rounded-xl border border-dashed px-4 py-3 text-sm text-muted-foreground', className)}
    >
      <span className="font-semibold text-foreground">{lead}</span> {rest} {ownAgent ? `${OWN_AGENT_LIMIT_LINE} ` : ''}
      <Link href={WORKSPACE_PATHS.pullRequests} prefetch={false} className="font-semibold text-link hover:underline">
        Pull requests
      </Link>
      {' · '}
      <Link href={WORKSPACE_ANCHORS.limitRow} prefetch={false} className="font-semibold text-link hover:underline">
        Change the limit in Settings
      </Link>
    </p>
  );
}
