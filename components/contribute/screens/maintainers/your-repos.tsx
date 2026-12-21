import type { ReactNode } from 'react';

import { CARD, SMALL } from './section';
import { MaintainerReposForm } from '@/components/contribute/screens/maintainer-repos-form';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { signInAsMaintainer } from '@/lib/contribute/maintainers.actions';
import type { MaintainerReposView } from '@/lib/contribute/maintainers.data';
import { cn } from '@/lib/utils';
import { type MaintainerErrorCode, maintainerErrorMessage } from '@/lib/workspace/errors';
import type { ContributeMaintainerFactsFieldsFragment } from '@/lib/workspace/graphql/maintainer.generated';
import { MAINTAINERS_PATH } from '@/lib/workspace/paths';

/** The light GitHub sign-in, back to `returnTo` (this page, or the report page with its query). */
export function MaintainerSignIn({
  label = 'Sign in with GitHub',
  returnTo = MAINTAINERS_PATH,
  caption = true,
  variant = 'default',
}: {
  label?: string;
  returnTo?: string;
  caption?: boolean;
  variant?: 'default' | 'outline' | 'link';
}) {
  return (
    <form action={signInAsMaintainer} className="flex flex-col items-start gap-2">
      <input type="hidden" name="returnTo" value={returnTo} />
      <Button
        type="submit"
        variant={variant}
        className={cn(variant === 'link' ? 'h-auto p-0 text-link' : 'min-h-11 px-5 font-semibold sm:min-h-10')}
      >
        {label}
      </Button>
      {caption ? (
        <span className="text-xs text-muted-foreground">
          This signs you in to GitRanks with GitHub, which lets us read your profile and email addresses. We use that
          access only on these pages, to list your repos and check your role in them, and no longer use it after an
          hour. If you are signed in to GitRanks as another account, you switch to the GitHub account you sign in with.
        </span>
      ) : null}
    </form>
  );
}

export const OPT_OUT_TITLE = 'Or switch it off here';

const OPT_OUT_TEXT =
  'Sign in with GitHub: we list the public repos you administer or maintain. Turn each off in one click.';

const LISTED_TEXT =
  'We check with GitHub that you can administer or maintain each repo, then stop at once. Open PRs stay as they are; close them if you like.';

function OptOutCard({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <Card
      id="your-repos"
      data-wide={wide ? '' : undefined}
      className={cn(CARD, 'scroll-mt-6', wide && 'md:col-span-full md:row-start-2')}
    >
      {children}
    </Card>
  );
}

/** While the visitor's repositories are read from GitHub. */
export function MaintainerReposLoading() {
  return (
    <OptOutCard>
      <strong className="text-[15px] font-semibold">{OPT_OUT_TITLE}</strong>
      <div className="flex flex-col gap-2" aria-busy="true">
        <span className={SMALL}>Reading your repos from GitHub…</span>
        <Skeleton className="h-11 w-full rounded-lg" />
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>
    </OptOutCard>
  );
}

/**
 * "Your repos": a sign-in, the repositories to switch off with what reports did in them, or why they could not be read.
 * `orgAccessUrl` is where an organization's member asks it to approve the sign-in's app.
 */
export function MaintainerReposPanel({
  view,
  orgAccessUrl,
  returnTo = MAINTAINERS_PATH,
  facts = null,
}: {
  view: MaintainerReposView;
  orgAccessUrl: string;
  /** Where the sign-in comes back to: the page with its footer link's `?from=`. */
  returnTo?: string;
  /** The keys a repo can set: each repo's settings show the live ones the page sets. */
  facts?: Pick<ContributeMaintainerFactsFieldsFragment, 'configKeys'> | null;
}) {
  if (view.state === 'listed') {
    return (
      <OptOutCard wide>
        <MaintainerReposForm
          title="Your repos"
          text={LISTED_TEXT}
          login={view.data.login}
          repos={view.data.repos}
          truncated={view.data.truncated}
          orgAccessUrl={orgAccessUrl}
          configKeys={facts?.configKeys ?? []}
        />
      </OptOutCard>
    );
  }

  const error = view.state === 'failed' ? view.error : null;
  return (
    <OptOutCard>
      <strong className="text-[15px] font-semibold">{OPT_OUT_TITLE}</strong>
      <span className={SMALL}>{OPT_OUT_TEXT}</span>
      {error ? (
        <p role="alert" data-error={error} className="text-sm text-destructive">
          {maintainerErrorMessage(error)}
        </p>
      ) : null}
      <div className="mt-auto">
        <NextStep error={error} returnTo={returnTo} />
      </div>
    </OptOutCard>
  );
}

/** A sign-in when there is none or GitHub refused it; after an outage, another try; nothing for what is not there. */
function NextStep({ error, returnTo }: { error: MaintainerErrorCode | null; returnTo: string }) {
  if (!error) return <MaintainerSignIn variant="outline" returnTo={returnTo} />;
  if (error === 'SIGNED_OUT') return <MaintainerSignIn label="Sign in again" returnTo={returnTo} />;
  if (error === 'NOT_AVAILABLE_YET') return null;
  return (
    <Button asChild variant="outline" className="min-h-11 self-start">
      <a href={`${MAINTAINERS_PATH}#opt-out`}>Try again</a>
    </Button>
  );
}
