'use client';

import { useId, useState, useTransition } from 'react';

import { CheckCard, CheckRow, FieldError, ReplyToField, SendError } from './form-fields';
import { focusFirst, OPTIONAL, TITLE, toggled } from './form-helpers';
import { HelpedSent } from './helped-sent';
import { RoleAlert, RoleBadge } from './role';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PrCard } from '@/components/workspace/pull-request/pr-card';
import { sendPrHelped } from '@/lib/contribute/maintainers.actions';
import type { PrFeedbackErrorCode } from '@/lib/workspace/errors';
import type {
  ContributePrCardFieldsFragment,
  ContributePrFeedbackResultFieldsFragment,
  ContributePrViewerFieldsFragment,
} from '@/lib/workspace/graphql/maintainer.generated';
import {
  HELPED_LIKES,
  hasErrors,
  helpedErrorsOf,
  PR_FEEDBACK_DETAILS_MAX,
  type PrFeedbackFieldErrors,
} from '@/lib/workspace/pull-request/pr-feedback';
import type { ContributeHelpedLike } from '@/types/generated/graphql';

export type PrHelpedInitial = { likes?: ContributeHelpedLike[]; word?: string };

/** "This PR helped": what they liked, a word for its author, and whether we may quote it. */
export function PrHelpedForm({
  card,
  viewer,
  returnTo,
  orgAccessUrl,
  initial,
  timelinePath = null,
}: {
  card: ContributePrCardFieldsFragment;
  viewer: ContributePrViewerFieldsFragment;
  returnTo: string;
  orgAccessUrl: string;
  initial?: PrHelpedInitial;
  /** The PR's public timeline, when it has one: the sent screen links back to it. */
  timelinePath?: string | null;
}) {
  const id = useId();
  const [likes, setLikes] = useState(() => new Set(initial?.likes ?? []));
  const [word, setWord] = useState(initial?.word ?? '');
  const [mayQuote, setMayQuote] = useState(false);
  const [replyTo, setReplyTo] = useState(viewer.replyTo ?? '');
  const [errors, setErrors] = useState<PrFeedbackFieldErrors>({});
  const [error, setError] = useState<PrFeedbackErrorCode | null>(null);
  const [sent, setSent] = useState<ContributePrFeedbackResultFieldsFragment | null>(null);
  const [pending, startTransition] = useTransition();
  const contributor = card.contributorLogin ?? 'its author';
  // A user's word reaches us alone; a maintainer's or collaborator's reaches the PR's author too.
  const wordShown = viewer.roleConfirmed && viewer.role !== 'USER';

  if (sent) return <HelpedSent card={card} timelinePath={timelinePath} />;

  const send = () => {
    const found = helpedErrorsOf({ word, replyTo });
    setErrors(found);
    if (hasErrors(found)) {
      focusFirst([!!found.details && `${id}-word`, !!found.replyTo && `${id}-reply`]);
      return;
    }
    startTransition(async () => {
      setError(null);
      const result = await sendPrHelped({ from: card.attemptId, likes: [...likes], word, mayQuote, replyTo });
      if (result.ok) setSent(result.data);
      else setError(result.error);
    });
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <RoleBadge viewer={viewer} card={card} />
      </div>
      <h1 className={TITLE}>Glad it helped. What worked?</h1>
      <PrCard card={card} />
      {viewer.roleConfirmed ? null : (
        <RoleAlert viewer={viewer} card={card} returnTo={returnTo} orgAccessUrl={orgAccessUrl} />
      )}
      <Card className="py-6">
        <CardContent className="flex flex-col gap-6">
          <form
            className="flex flex-col gap-6"
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-3 text-sm font-medium">What you liked {OPTIONAL}</legend>
              <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {HELPED_LIKES.map(({ value, label }) => (
                  <CheckRow
                    key={value}
                    id={`${id}-${value}`}
                    label={label}
                    checked={likes.has(value)}
                    onChange={(on) => setLikes((current) => toggled(current, value, on))}
                  />
                ))}
              </div>
            </fieldset>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`${id}-word`}>
                A word for {contributor} {OPTIONAL}
              </Label>
              <Textarea
                id={`${id}-word`}
                value={word}
                maxLength={PR_FEEDBACK_DETAILS_MAX + 1}
                onChange={(event) => setWord(event.target.value)}
                aria-invalid={!!errors.details}
                aria-describedby={errors.details ? `${id}-word-error ${id}-word-help` : `${id}-word-help`}
              />
              <FieldError id={`${id}-word-error`}>{errors.details}</FieldError>
              <span
                id={`${id}-word-help`}
                data-word-shown={wordShown ? 'yes' : 'no'}
                className="text-xs text-muted-foreground"
              >
                {wordShown
                  ? `We pass it on to ${contributor} on GitRanks, with your login.`
                  : `It reaches us. ${contributor} sees what you liked; only maintainers’ and collaborators’ words are passed on.`}
              </span>
            </div>
            <CheckCard
              id={`${id}-quote`}
              title="You may quote this on gitranks.com"
              text="With your login and the repo name. We ask again before anything goes up."
              checked={mayQuote}
              onChange={setMayQuote}
            />
            <ReplyToField
              id={`${id}-reply`}
              value={replyTo}
              onChange={setReplyTo}
              error={errors.replyTo}
              hint="optional, if you’d like an answer"
            />
            <Button type="submit" size="lg" className="min-h-11 self-start px-6 font-semibold" disabled={pending}>
              {pending ? 'Sending…' : 'Send'}
            </Button>
          </form>
          {error ? <SendError error={error} returnTo={returnTo} /> : null}
        </CardContent>
      </Card>
    </>
  );
}
