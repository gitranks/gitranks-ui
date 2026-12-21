'use client';

import { useId, useState, useTransition } from 'react';

import { CheckCard, CheckRow, FieldError, ReplyToField, SendError } from './form-fields';
import { focusFirst, OPTIONAL, toggled } from './form-helpers';
import { ReportSent } from './report-sent';
import { RoleAlert, RoleBadge } from './role';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PrCard } from '@/components/workspace/pull-request/pr-card';
import { sendPrReport } from '@/lib/contribute/maintainers.actions';
import type { PrFeedbackErrorCode } from '@/lib/workspace/errors';
import type {
  ContributePrCardFieldsFragment,
  ContributePrFeedbackResultFieldsFragment,
  ContributePrViewerFieldsFragment,
} from '@/lib/workspace/graphql/maintainer.generated';
import {
  actionChoicesOf,
  hasErrors,
  PR_FEEDBACK_DETAILS_MAX,
  type PrFeedbackFieldErrors,
  REPORT_REASONS,
  reportErrorsOf,
} from '@/lib/workspace/pull-request/pr-feedback';
import type { ContributePrAction, ContributeReportReason } from '@/types/generated/graphql';

export type PrReportInitial = { reasons?: ContributeReportReason[]; details?: string; actions?: ContributePrAction[] };

/** "Report this PR": what went wrong, the details, and for a maintainer what to stop at once. */
export function PrReportForm({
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
  /** The form as it starts: the catalogue draws it filled in. */
  initial?: PrReportInitial;
  /** The PR's public timeline, when it has one: the sent screen links back to it. */
  timelinePath?: string | null;
}) {
  const id = useId();
  const maintainer = viewer.roleConfirmed && viewer.role === 'MAINTAINER';
  const [reasons, setReasons] = useState(() => new Set(initial?.reasons ?? []));
  const [details, setDetails] = useState(initial?.details ?? '');
  const [actions, setActions] = useState(() => new Set(maintainer ? (initial?.actions ?? []) : []));
  const [replyTo, setReplyTo] = useState(viewer.replyTo ?? '');
  const [errors, setErrors] = useState<PrFeedbackFieldErrors>({});
  const [error, setError] = useState<PrFeedbackErrorCode | null>(null);
  const [sent, setSent] = useState<ContributePrFeedbackResultFieldsFragment | null>(null);
  const [pending, startTransition] = useTransition();

  if (sent) {
    return (
      <ReportSent
        card={card}
        result={sent}
        requested={maintainer ? [...actions] : []}
        replyTo={replyTo.trim() || null}
        timelinePath={timelinePath}
      />
    );
  }

  const send = () => {
    const fields = { reasons: [...reasons], details, replyTo };
    const found = reportErrorsOf(fields);
    setErrors(found);
    if (hasErrors(found)) {
      focusFirst([
        !!found.reasons && `${id}-${REPORT_REASONS[0].value}`,
        !!found.details && `${id}-details`,
        !!found.replyTo && `${id}-reply`,
      ]);
      return;
    }
    startTransition(async () => {
      setError(null);
      const result = await sendPrReport({
        from: card.attemptId,
        ...fields,
        reasons: [...reasons],
        actions: maintainer ? [...actions] : [],
      });
      if (result.ok) setSent(result.data);
      else setError(result.error);
    });
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <RoleBadge viewer={viewer} card={card} />
      </div>
      <PrCard card={card} />
      <RoleAlert viewer={viewer} card={card} returnTo={returnTo} orgAccessUrl={orgAccessUrl} />
      <Card className="py-6">
        <CardContent className="flex flex-col gap-6">
          <form
            className="flex flex-col gap-6"
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <fieldset
              className="flex flex-col gap-3"
              aria-describedby={errors.reasons ? `${id}-reasons-error` : undefined}
            >
              <legend className="mb-3 text-sm font-medium">What went wrong</legend>
              <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {REPORT_REASONS.map(({ value, label }) => (
                  <CheckRow
                    key={value}
                    id={`${id}-${value}`}
                    label={label}
                    checked={reasons.has(value)}
                    onChange={(on) => setReasons((current) => toggled(current, value, on))}
                  />
                ))}
              </div>
              <FieldError id={`${id}-reasons-error`}>{errors.reasons}</FieldError>
            </fieldset>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`${id}-details`}>Details {OPTIONAL}</Label>
              <Textarea
                id={`${id}-details`}
                value={details}
                maxLength={PR_FEEDBACK_DETAILS_MAX + 1}
                onChange={(event) => setDetails(event.target.value)}
                aria-invalid={!!errors.details}
                aria-describedby={errors.details ? `${id}-details-error` : undefined}
                placeholder="What happened, in a line or two"
              />
              <FieldError id={`${id}-details-error`}>{errors.details}</FieldError>
            </div>
            <fieldset className="flex flex-col gap-2.5">
              <legend className="mb-1.5 flex flex-col gap-1.5">
                <span className="text-sm font-medium">Want us to stop something right away? {OPTIONAL}</span>
                <span className="text-sm text-muted-foreground">
                  {maintainer
                    ? 'Pick any. They apply the moment you send the report, before we read it. Undo any of them later under Your repos.'
                    : `Only admins and maintainers of ${card.nameWithOwner} can do this. We check your report first, then decide.`}
                </span>
              </legend>
              {actionChoicesOf(card).map(({ value, title, text }) => (
                <CheckCard
                  key={value}
                  id={`${id}-${value}`}
                  title={title}
                  text={text}
                  checked={actions.has(value)}
                  disabled={!maintainer}
                  onChange={(on) => setActions((current) => toggled(current, value, on))}
                />
              ))}
            </fieldset>
            <ReplyToField
              id={`${id}-reply`}
              value={replyTo}
              onChange={setReplyTo}
              error={errors.replyTo}
              hint="we answer every report"
            />
            <Button type="submit" size="lg" className="min-h-11 self-start px-6 font-semibold" disabled={pending}>
              {pending ? 'Sending…' : maintainer && actions.size ? 'Send report and apply' : 'Send report'}
            </Button>
          </form>
          {error ? <SendError error={error} returnTo={returnTo} /> : null}
        </CardContent>
      </Card>
    </>
  );
}
