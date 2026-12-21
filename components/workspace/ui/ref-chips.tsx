import { CircleDot, GitPullRequest } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';
import { githubUrlOf } from '@/lib/workspace/session/attempt-format';

const CHIP =
  'inline-flex h-6 shrink-0 items-center gap-1 rounded-md border bg-card px-1.5 font-mono text-xs font-medium whitespace-nowrap text-foreground/80 transition-colors hover:bg-accent hover:text-foreground';

/** One chip: GitHub's page in a new tab, or plain text when there is no page to open. */
function Chip({ href, icon, children }: { href: string | null; icon: ReactNode; children: ReactNode }) {
  if (!href) {
    return (
      <span className={cn(CHIP, 'hover:bg-card hover:text-foreground/80')}>
        {icon}
        {children}
      </span>
    );
  }
  return (
    <a className={CHIP} href={href} target="_blank" rel="noopener noreferrer">
      {icon}
      {children}
      <span aria-hidden="true">↗</span>
      <span className="sr-only">(opens GitHub)</span>
    </a>
  );
}

/** GitHub's page of `repo`; null for anything not of GitHub's `owner/name` shape, which stays text. */
const repoUrlOf = (repo: string | null | undefined) =>
  repo && /^[\w.-]+\/[\w.-]+$/.test(repo) ? `https://github.com/${repo}` : null;

/** `PR #N ↗` alone, to GitHub: the pull request's own address, else the repo's pull request by its number. */
function PullRequestChip({
  repo,
  pr,
}: {
  repo: string | null | undefined;
  pr: { number: number; url?: string | null };
}) {
  return (
    <Chip
      href={githubUrlOf(pr.url ?? '') ?? (repoUrlOf(repo) ? `${repoUrlOf(repo)}/pull/${pr.number}` : null)}
      icon={<GitPullRequest aria-hidden="true" className="size-3" />}
    >
      PR #{pr.number}
    </Chip>
  );
}

/**
 * "This is the issue, this is the pull request" (decision 5): the repo in mono, then `Issue #N ↗` and, when one
 * exists, `PR #N ↗`, both to GitHub in a new tab; then `children` (the Learn pill, a state). The row's title opens our
 * page. With no repo its name is left out and the issue chip is plain text; a PR chip with its own GitHub address still
 * links. They wrap under the repo on a phone.
 */
export function RefChips({
  repo,
  issue,
  pr,
  children,
  className,
}: {
  /** `owner/name`; null: no name shown. */
  repo: string | null | undefined;
  issue: number | null;
  pr?: { number: number; url?: string | null } | null;
  children?: ReactNode;
  className?: string;
}) {
  const base = repoUrlOf(repo);
  const icon = 'size-3';
  return (
    <span
      data-refs=""
      className={cn('flex flex-wrap items-center gap-x-2 gap-y-1.5 font-mono text-xs text-muted-foreground', className)}
    >
      {repo ? <span className="text-sm">{repo}</span> : null}
      {issue ? (
        <Chip href={base ? `${base}/issues/${issue}` : null} icon={<CircleDot aria-hidden="true" className={icon} />}>
          Issue #{issue}
        </Chip>
      ) : null}
      {pr ? <PullRequestChip repo={repo} pr={pr} /> : null}
      {children ? <span className="contents font-sans">{children}</span> : null}
    </span>
  );
}
