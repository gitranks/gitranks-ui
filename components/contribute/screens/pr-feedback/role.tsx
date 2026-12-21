'use client';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { signInAsMaintainer } from '@/lib/contribute/maintainers.actions';
import type {
  ContributePrCardFieldsFragment,
  ContributePrViewerFieldsFragment,
} from '@/lib/workspace/graphql/maintainer.generated';

/** The visitor's role in the PR's repo, in plain words, as GitHub answered for their account. */
export function RoleBadge({
  viewer,
  card,
}: {
  viewer: ContributePrViewerFieldsFragment;
  card: ContributePrCardFieldsFragment;
}) {
  const repo = card.nameWithOwner;
  if (viewer.roleConfirmed && viewer.role === 'MAINTAINER') {
    return (
      <Badge data-role="MAINTAINER" variant="secondary" className="bg-positive/15 px-3 py-1.5 text-[13px] font-medium">
        ✓ Maintainer of {repo} · confirmed with GitHub
      </Badge>
    );
  }
  if (viewer.roleConfirmed && viewer.role === 'COLLABORATOR') {
    return (
      <Badge data-role="COLLABORATOR" variant="secondary" className="px-3 py-1.5 text-[13px] font-medium">
        Collaborator in {repo} · can push code, not manage the repo
      </Badge>
    );
  }
  return (
    <Badge data-role="USER" variant="outline" className="px-3 py-1.5 text-[13px] font-medium whitespace-normal">
      {viewer.login ? `Signed in as ${viewer.login}` : 'Signed in'} ·{' '}
      {viewer.roleConfirmed ? `no role in ${repo}` : `role in ${repo} not confirmed`}
    </Badge>
  );
}

const WARNING = 'border-warning/40 bg-warning-soft text-warning-soft-foreground';

/** Why a report from this visitor applies nothing by itself: their role, or that GitHub could not confirm it. */
export function RoleAlert({
  viewer,
  card,
  returnTo,
  orgAccessUrl,
}: {
  viewer: ContributePrViewerFieldsFragment;
  card: ContributePrCardFieldsFragment;
  returnTo: string;
  orgAccessUrl: string;
}) {
  if (viewer.roleConfirmed && viewer.role === 'MAINTAINER') return null;
  const repo = card.nameWithOwner;
  const orgHint = viewer.restrictedOrg ? (
    <p data-org-hint="">
      If {viewer.restrictedOrg} restricts third-party apps, GitHub may hide your role from us. An org owner can approve
      GitRanks; until then you can still report.{' '}
      <a href={orgAccessUrl} target="_blank" rel="noopener noreferrer" className="text-link hover:underline">
        Ask for approval on GitHub ↗
      </a>
    </p>
  ) : null;

  if (!viewer.roleConfirmed) {
    return (
      <Alert data-role-alert="unconfirmed" className={WARNING}>
        <AlertTitle className="line-clamp-none">We couldn’t confirm your role in {repo}</AlertTitle>
        <AlertDescription className="text-current/90">
          <p>
            GitHub didn’t tell us, so nothing changes by itself. You can still report, and a person reviews it within
            one working day.
          </p>
          {orgHint}
        </AlertDescription>
      </Alert>
    );
  }
  if (viewer.role === 'COLLABORATOR') {
    return (
      <Alert data-role-alert="collaborator" className={WARNING}>
        <AlertTitle className="line-clamp-none">You can report, but not stop work here</AlertTitle>
        <AlertDescription className="text-current/90">
          <p>
            GitHub shows you can push code here but not manage the repo’s settings, and stopping our work takes that.
            Your report is marked as from the team and we look at it the same day. To stop work now, ask an admin.
          </p>
        </AlertDescription>
      </Alert>
    );
  }
  return (
    <Alert data-role-alert="user" className={WARNING}>
      <AlertTitle className="line-clamp-none">We can’t confirm you maintain {repo}</AlertTitle>
      <AlertDescription className="text-current/90">
        <p>
          GitHub shows this account isn’t on the repo’s team. You can still report: nothing changes by itself, and a
          person reviews it within one working day.
        </p>
        <div className="flex flex-wrap items-center gap-x-1">
          <span>Maintain the repo with another account?</span>
          <form action={signInAsMaintainer}>
            <input type="hidden" name="returnTo" value={returnTo} />
            <Button type="submit" variant="link" className="h-auto p-0 text-link">
              Sign in as that account
            </Button>
          </form>
        </div>
        {orgHint}
      </AlertDescription>
    </Alert>
  );
}
