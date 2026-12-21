'use client';

import Link from 'next/link';

import { type DraftForm, DraftInput, Field, Fold, selectClass } from './settings-fields';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { ContributePace } from '@/lib/workspace/contribute.types';
import { ordinalDay, PACES } from '@/lib/workspace/format';
import { WORKSPACE_ANCHORS } from '@/lib/workspace/paths';
import { moreLimitsSummaryOf } from '@/lib/workspace/settings-draft';

const DAYS = Array.from({ length: 31 }, (_, index) => index + 1);

/** The Agent tab's budget: the cycle's cap, the pace, and the rest of the limits in a fold. */
export function BudgetFields({
  form,
  open,
  onToggle,
}: {
  form: DraftForm;
  /** Whether its fold is open. */
  open: boolean;
  onToggle: () => void;
}) {
  const { id, draft, set, field } = form;
  return (
    <>
      <Field label="Each billing cycle" htmlFor={field('cycleCapUsd')}>
        <div className="max-w-48">
          <DraftInput form={form} name="cycleCapUsd" />
        </div>
        <span className="text-sm text-muted-foreground">
          We never start an attempt that could cross a limit. Amounts are at list price, the unit your credits are
          counted in.
        </span>
      </Field>

      <div id="pacing" className="flex scroll-mt-20 flex-col gap-2">
        <span id={`${field('pace')}-legend`} className="text-sm font-medium">
          How we spread the work
        </span>
        <RadioGroup
          aria-labelledby={`${field('pace')}-legend`}
          value={draft.pace}
          onValueChange={(next) => set('pace', next as ContributePace)}
          className="gap-2"
        >
          {(Object.keys(PACES) as ContributePace[]).map((pace) => (
            <label
              key={pace}
              htmlFor={`${field('pace')}-${pace}`}
              className={cn(
                'flex cursor-pointer items-start gap-2.5 rounded-lg border px-3.5 py-3 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
                draft.pace === pace && 'border-primary bg-brand-soft/50 ring-1 ring-primary',
              )}
            >
              <RadioGroupItem id={`${field('pace')}-${pace}`} value={pace} className="mt-1" />
              <span className="flex flex-col">
                <span className="font-medium">{PACES[pace].title}</span>
                <span className="text-sm text-muted-foreground">{PACES[pace].text}</span>
              </span>
            </label>
          ))}
        </RadioGroup>
        <span className="text-sm text-muted-foreground">Your credits expire when they renew.</span>
      </div>

      <Fold
        id={`${id}-more`}
        anchor="more-limits"
        title="More limits"
        summary={moreLimitsSummaryOf(draft)}
        open={open}
        onToggle={onToggle}
      >
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Each week" htmlFor={field('weekCapUsd')}>
            <DraftInput form={form} name="weekCapUsd" placeholder="No limit" />
          </Field>
          <Field label="Each day" htmlFor={field('dayCapUsd')}>
            <DraftInput form={form} name="dayCapUsd" placeholder="No limit" />
          </Field>
          <Field label="Each run" htmlFor={field('attemptCapUsd')}>
            <DraftInput form={form} name="attemptCapUsd" />
          </Field>
          <Field label="Sweep days" htmlFor={field('sweepDays')}>
            <DraftInput form={form} name="sweepDays" />
          </Field>
          <Field label="Credits renew on" htmlFor={field('renewalDay')}>
            <Select value={String(draft.renewalDay)} onValueChange={(next) => set('renewalDay', Number(next))}>
              <SelectTrigger id={field('renewalDay')} className={selectClass}>
                <SelectValue>{ordinalDay(draft.renewalDay)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {DAYS.map((day) => (
                  <SelectItem key={day} value={String(day)}>
                    {ordinalDay(day)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
        <span className="text-sm text-muted-foreground">
          Leave week or day empty for no limit. A no-go check uses at most a tenth of the attempt limit before the agent
          decides whether to go on.
        </span>
        <Link
          href={WORKSPACE_ANCHORS.attemptsRow}
          prefetch={false}
          className="self-start text-sm font-semibold text-link hover:underline"
          data-attempts-moved=""
        >
          Attempts at a time is in Settings →
        </Link>
      </Fold>
    </>
  );
}
