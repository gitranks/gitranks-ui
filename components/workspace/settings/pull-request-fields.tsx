import { type DraftForm, DraftInput, Field } from './settings-fields';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ReposAskLessNote } from '@/components/workspace/pull-request/repo-rules';
import { AttemptsAtATimeField } from '@/components/workspace/settings/attempts-field';
import { HEADING } from '@/components/workspace/ui/primitives';
import type { ContributeLimitsFieldsFragment } from '@/lib/workspace/graphql/overview.generated';
import { openPrsOverrideOf } from '@/lib/workspace/settings/access-limits';
import { DCO_CHOICES } from '@/lib/workspace/settings/settings-draft';
import type { ContributeDcoMode } from '@/types/generated/graphql';

/** Above these, one line says that large pull requests are merged less often. */
const DEFAULT_MAX_LINES = 400;
const DEFAULT_MAX_FILES = 15;

/**
 * Settings' pull requests: their size, how many at a time, and the sign-off. `limits` shows an open PR limit set for
 * the account in place of that setting.
 */
export function PullRequestFields({
  form,
  limits,
}: {
  form: DraftForm;
  limits?: ContributeLimitsFieldsFragment | null;
}) {
  const { draft, set, field } = form;
  const prsOverride = openPrsOverrideOf(limits);
  const lines = Number(draft.maxChangedLines);
  const files = Number(draft.maxFiles);
  const large = lines > DEFAULT_MAX_LINES || files > DEFAULT_MAX_FILES;
  return (
    <>
      <div id="size" className="flex scroll-mt-20 flex-col gap-3.5">
        <div className="flex flex-col gap-1">
          <h2 className={HEADING.block}>Pull request size</h2>
          <span className="text-sm text-muted-foreground">An attempt above these limits stops before review.</span>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Changed lines" htmlFor={field('maxChangedLines')}>
            <DraftInput form={form} name="maxChangedLines" />
          </Field>
          <Field label="Files" htmlFor={field('maxFiles')}>
            <DraftInput form={form} name="maxFiles" />
          </Field>
        </div>
        {/* Its place is kept, so the form below does not move as the numbers are typed. */}
        <span className="min-h-5 text-sm text-warning" aria-live="polite" data-large-note="">
          {large ? 'Large pull requests are merged less often.' : null}
        </span>
      </div>
      <div className="grid gap-3.5 border-t pt-4 sm:grid-cols-2">
        {prsOverride === null ? null : (
          // Over both boxes, so the two stay the same, and next to its box on a phone too.
          <span
            id={`${field('openPrsAtATime')}-hint`}
            className="text-xs text-muted-foreground sm:col-span-2"
            data-cap-hint=""
          >
            Open PRs at a time is set for your account by GitRanks.
          </span>
        )}
        <div id="open" className="scroll-mt-20">
          {/* A limit set for the account holds over the setting: shown, not edited. The setting is kept and saved as it
              is, and holds again once that limit is lifted. Its note is over both boxes. */}
          <Field label="Open PRs at a time" htmlFor={field('openPrsAtATime')}>
            <DraftInput form={form} name="openPrsAtATime" held={prsOverride} />
          </Field>
        </div>
        <AttemptsAtATimeField id={field('attemptsAtATime')}>
          <DraftInput form={form} name="attemptsAtATime" helped />
        </AttemptsAtATimeField>
      </div>
      <ReposAskLessNote text="Repos can ask for less: their rules lower these limits for their pull requests." />
      <div id="dco" className="flex scroll-mt-20 flex-col gap-2 border-t pt-4">
        <span id={`${field('dco')}-legend`} className="text-sm font-medium">
          DCO sign-off, for repos that require it
        </span>
        <span id={`${field('dco')}-help`} className="-mt-1 text-xs text-muted-foreground">
          Some repos require a Developer Certificate of Origin sign-off on every commit; elsewhere nothing is asked and
          nothing is signed off.
        </span>
        <RadioGroup
          aria-labelledby={`${field('dco')}-legend`}
          aria-describedby={`${field('dco')}-help`}
          value={draft.dco}
          onValueChange={(next) => set('dco', next as ContributeDcoMode)}
          className="gap-2"
        >
          {DCO_CHOICES.map(([dco, label]) => (
            <label key={dco} htmlFor={`${field('dco')}-${dco}`} className="flex items-center gap-2.5 text-sm">
              <RadioGroupItem id={`${field('dco')}-${dco}`} value={dco} />
              {label}
            </label>
          ))}
        </RadioGroup>
      </div>
    </>
  );
}
