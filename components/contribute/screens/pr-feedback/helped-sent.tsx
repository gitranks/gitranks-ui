'use client';

import { TITLE } from './form-helpers';
import { useFocusOnMount } from './use-focus-on-mount';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PrCard } from '@/components/workspace/pull-request/pr-card';
import { cn } from '@/lib/utils';
import type { ContributePrCardFieldsFragment } from '@/lib/workspace/graphql/maintainer.generated';
import { maintainersSectionPath, prUrlOf } from '@/lib/workspace/pull-request/pr-feedback';

/** After "This PR helped": it is on the author's page, and how to get more PRs like it. */
export function HelpedSent({
  card,
  timelinePath = null,
}: {
  card: ContributePrCardFieldsFragment;
  timelinePath?: string | null;
}) {
  const contributor = card.contributorLogin ?? 'Its author';
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <div data-sent="helped" className="flex flex-col gap-5">
      <h1 ref={heading} tabIndex={-1} className={cn(TITLE, 'outline-none')}>
        Noted. {contributor} will see it
      </h1>
      <PrCard card={card} />
      <Alert className="border-positive/30 bg-positive/10">
        <AlertTitle>Sent</AlertTitle>
        <AlertDescription className="text-foreground">
          Your note is on {card.contributorLogin ? `${card.contributorLogin}’s` : 'their'} contribution page. Good words
          also teach our checks what your repo likes.
        </AlertDescription>
      </Alert>
      <Card className="gap-2.5 p-5 shadow-none">
        <strong className="text-[15px] font-semibold">Want more PRs like this?</strong>
        <span className="text-sm text-muted-foreground">
          Add the badge to your README so contributors know {card.nameWithOwner} welcomes careful help, and set your
          rules in .github/gitranks.yml.
        </span>
        <div className="flex flex-wrap gap-2">
          <Button asChild className="min-h-11 sm:min-h-9">
            <a href={maintainersSectionPath('work-with-us', card.attemptId)}>Get the badge</a>
          </Button>
          <Button asChild variant="outline" className="min-h-11 sm:min-h-9">
            <a href={maintainersSectionPath('opt-out')}>Rules for {card.nameWithOwner}</a>
          </Button>
        </div>
      </Card>
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" className="min-h-11 sm:min-h-9">
          <a href={prUrlOf(card)}>Back to the PR on GitHub</a>
        </Button>
        {timelinePath ? (
          <Button asChild variant="outline" className="min-h-11 sm:min-h-9">
            <a href={timelinePath}>See how this PR was made</a>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
