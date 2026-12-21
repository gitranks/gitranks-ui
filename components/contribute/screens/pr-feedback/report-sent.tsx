'use client';

import { type ReactNode, useState, useTransition } from 'react';
import { toast } from 'sonner';

import { TITLE } from './form-helpers';
import { useFocusOnMount } from './use-focus-on-mount';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PrCard } from '@/components/workspace/pull-request/pr-card';
import { undoPrAction } from '@/lib/contribute/maintainers.actions';
import { cn } from '@/lib/utils';
import { prFeedbackErrorMessage } from '@/lib/workspace/errors';
import type {
  ContributePrActionStateFieldsFragment,
  ContributePrCardFieldsFragment,
  ContributePrFeedbackResultFieldsFragment,
} from '@/lib/workspace/graphql/maintainer.generated';
import {
  appliedActionText,
  maintainersSectionPath,
  prUrlOf,
  undoneActionText,
} from '@/lib/workspace/pull-request/pr-feedback';
import type { ContributePrAction } from '@/types/generated/graphql';

const live = (actions: ContributePrActionStateFieldsFragment[]) => actions.filter(({ undoneAt }) => !undoneAt);

/** After a report: what applied at once (each with Undo), and what happens next. */
export function ReportSent({
  card,
  result,
  requested = [],
  replyTo,
  timelinePath = null,
}: {
  card: ContributePrCardFieldsFragment;
  result: ContributePrFeedbackResultFieldsFragment;
  /** The PR's public timeline, when it has one: linked back to. */
  timelinePath?: string | null;
  /** What the visitor asked to stop at once: GitHub's answer at the send decides whether it applied. */
  requested?: ContributePrAction[];
  replyTo: string | null;
}) {
  // The role GitHub gave at the send, not the one the form was shown for.
  const maintainer = result.role === 'MAINTAINER';
  const dropped = requested.length > 0 && !maintainer;
  const heading = useFocusOnMount<HTMLHeadingElement>();
  const [actions, setActions] = useState(result.actions);
  const [undone, setUndone] = useState<ContributePrAction[]>([]);
  const [pending, startTransition] = useTransition();
  const applied = live(actions);

  // A failed Undo says so in a toast, so nothing on the page moves; the line keeps its Undo for another try.
  const undo = (kind: ContributePrAction) =>
    startTransition(async () => {
      const answer = await undoPrAction({ feedbackId: result.feedbackId, repoId: card.repositoryId, kind });
      if (answer.ok) {
        setActions(answer.data.actions);
        setUndone((current) => [...current, kind]);
      } else toast.error(prFeedbackErrorMessage(answer.error, 'undo'));
    });

  const contributor = card.contributorLogin ?? 'its author';
  return (
    <div data-sent={result.label} className="flex flex-col gap-5">
      <h1 ref={heading} tabIndex={-1} className={cn(TITLE, 'outline-none')}>
        {applied.length ? 'Thanks. It’s with us, and your choices already apply' : 'Thanks. It’s with us'}
      </h1>
      <PrCard card={card} />
      {dropped ? (
        <Alert data-dropped="" className="border-warning/40 bg-warning-soft text-warning-soft-foreground">
          <AlertTitle className="line-clamp-none">Nothing was applied</AlertTitle>
          <AlertDescription className="text-current/90">
            GitHub no longer confirms you maintain {card.nameWithOwner}, so nothing was applied; your report is with us.
          </AlertDescription>
        </Alert>
      ) : null}
      {applied.length || undone.length ? (
        <Alert data-applied="" className="border-positive/30 bg-positive/10">
          <AlertTitle>Done at once</AlertTitle>
          <AlertDescription className="text-foreground">
            {applied.map(({ kind }) => (
              <p key={kind} data-action={kind}>
                {appliedActionText(kind, card)}{' '}
                <Button
                  type="button"
                  variant="link"
                  className="h-auto p-0 text-link"
                  disabled={pending}
                  onClick={() => undo(kind)}
                >
                  Undo
                </Button>
              </p>
            ))}
            {undone.map((kind) => (
              <p key={`undone-${kind}`} data-undone={kind} className="text-muted-foreground">
                {undoneActionText(kind, card)}
              </p>
            ))}
          </AlertDescription>
        </Alert>
      ) : null}
      <Card className="gap-3 p-5 shadow-none">
        <strong className="text-[15px] font-semibold">What happens next</strong>
        <NextStep n={1} title="A person reads it today">
          Report {result.label}
          {result.added ? ', with what you wrote before' : null}
        </NextStep>
        <NextStep n={2} title={`We check the PR, the agent’s run and what ${contributor} reviewed`}>
          and tell {contributor} what you reported, without your name
        </NextStep>
        {replyTo ? (
          <NextStep n={3} title={`We write to ${replyTo}`}>
            with what we found and what we changed
          </NextStep>
        ) : null}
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
        {maintainer ? (
          <Button asChild variant="outline" className="min-h-11 sm:min-h-9">
            <a href={maintainersSectionPath('opt-out')}>Rules for {card.nameWithOwner}</a>
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function NextStep({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[36px_1fr] items-start gap-3">
      <span
        aria-hidden="true"
        className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary"
      >
        {n}
      </span>
      <div className="flex flex-col gap-0.5">
        <strong className="text-sm font-semibold">{title}</strong>
        <span className="text-[13px] text-muted-foreground">{children}</span>
      </div>
    </div>
  );
}
