'use client';

import { type DraftForm, Field, Fold, ModelSelect, selectClass } from './settings-fields';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { ContributeEffort, ContributeModel } from '@/lib/workspace/contribute.types';
import { EFFORTS, MODELS } from '@/lib/workspace/format';
import { helperModelLabelOf, SAME_AS_MAIN, testModelLabelOf } from '@/lib/workspace/settings-draft';

/** The Agent tab's model and effort, and the models for smaller tasks in a fold. */
export function ModelFields({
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
      <div className="grid gap-3.5 sm:grid-cols-2">
        <Field label="Main model" htmlFor={field('mainModel')}>
          <ModelSelect form={form} name="mainModel" label={(model) => MODELS[model]} />
        </Field>
        <Field label="Effort" htmlFor={field('effort')}>
          <Select value={draft.effort} onValueChange={(next) => set('effort', next as ContributeEffort)}>
            <SelectTrigger id={field('effort')} className={selectClass}>
              <SelectValue>{EFFORTS[draft.effort]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(EFFORTS) as ContributeEffort[]).map((effort) => (
                <SelectItem key={effort} value={effort}>
                  {EFFORTS[effort]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <span className="-mt-2 text-sm text-muted-foreground">
        Bigger models fix harder issues and cost more per attempt.
      </span>
      <Fold
        id={`${id}-models`}
        title="Models for smaller tasks"
        summary={`${helperModelLabelOf(draft.helperModel)} runs tests and reads logs · writing tests: ${testModelLabelOf(draft.testModel).toLowerCase()}`}
        open={open}
        onToggle={onToggle}
      >
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Running tests and reading logs" htmlFor={field('helperModel')}>
            <ModelSelect form={form} name="helperModel" label={helperModelLabelOf} />
          </Field>
          <Field label="Writing tests" htmlFor={field('testModel')}>
            <Select
              value={draft.testModel ?? SAME_AS_MAIN}
              onValueChange={(next) => set('testModel', next === SAME_AS_MAIN ? null : (next as ContributeModel))}
            >
              <SelectTrigger id={field('testModel')} className={selectClass}>
                <SelectValue>{testModelLabelOf(draft.testModel)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={SAME_AS_MAIN}>{testModelLabelOf(null)}</SelectItem>
                {(Object.keys(MODELS) as ContributeModel[]).map((model) => (
                  <SelectItem key={model} value={model}>
                    {testModelLabelOf(model)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
      </Fold>
    </>
  );
}
