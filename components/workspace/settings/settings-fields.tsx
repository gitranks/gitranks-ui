import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { MODELS } from '@/lib/workspace/format';
import type { Draft } from '@/lib/workspace/settings/settings-draft';
import type { ContributeModel } from '@/types/generated/graphql';

export const inputClass = 'h-auto rounded-lg py-2.5 font-mono md:text-base';
export const selectClass = 'data-[size=default]:h-auto w-full rounded-lg py-2.5 text-base';

/** A page's form as its fields read it: the draft, a change of it, and the id of each field. */
export type DraftForm = {
  id: string;
  draft: Draft;
  set: <K extends keyof Draft>(key: K, value: Draft[K]) => void;
  field: (key: keyof Draft) => string;
};

export function DraftInput({
  form: { draft, set, field },
  name,
  placeholder,
  helped = false,
  held = null,
}: {
  form: DraftForm;
  name: keyof Draft;
  placeholder?: string;
  /** Tied to a line of help beside it. */
  helped?: boolean;
  /** Set for the account: shown in place of the draft's own, which is kept, and not edited. */
  held?: number | null;
}) {
  if (held !== null) {
    return (
      <Input
        id={field(name)}
        readOnly
        value={String(held)}
        aria-describedby={`${field(name)}-hint`}
        className={cn(inputClass, 'bg-muted text-muted-foreground')}
      />
    );
  }
  return (
    <Input
      id={field(name)}
      aria-describedby={helped ? `${field(name)}-help` : undefined}
      inputMode="decimal"
      value={draft[name] as string}
      placeholder={placeholder}
      onChange={(event) => set(name, event.target.value as never)}
      className={inputClass}
    />
  );
}

export function ModelSelect({
  form: { draft, set, field },
  name,
  label,
}: {
  form: DraftForm;
  name: 'mainModel' | 'helperModel';
  label: (model: ContributeModel) => string;
}) {
  return (
    <Select value={draft[name]} onValueChange={(next) => set(name, next as ContributeModel)}>
      <SelectTrigger id={field(name)} className={selectClass}>
        <SelectValue>{label(draft[name])}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {(Object.keys(MODELS) as ContributeModel[]).map((model) => (
          <SelectItem key={model} value={model}>
            {label(model)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function Field({
  label,
  children,
  htmlFor,
  hint,
}: {
  label: string;
  children: ReactNode;
  htmlFor: string;
  /** A line under the field, tied to it as its description. */
  hint?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint ? (
        <span id={`${htmlFor}-hint`} className="text-xs text-muted-foreground" data-cap-hint="">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

/** A fold for the fields most people leave as they are: its title, their values in a line, and the fields. */
export function Fold({
  id,
  anchor,
  title,
  summary,
  open,
  onToggle,
  children,
}: {
  id: string;
  /** Its id on the page, for links that name a field inside it. */
  anchor?: string;
  title: string;
  summary: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div id={anchor} className="scroll-mt-20 rounded-xl border" data-fold={open ? 'open' : 'closed'}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <ChevronRight
          aria-hidden="true"
          className={cn('size-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-90')}
        />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm font-semibold">{title}</span>
          <span className="text-sm text-muted-foreground">{summary}</span>
        </span>
      </button>
      {/* Kept on the page while folded, so the draft and the labels stay as they are. */}
      <div id={id} hidden={!open} className="flex flex-col gap-4 border-t px-4 pt-4 pb-4">
        {children}
      </div>
    </div>
  );
}
