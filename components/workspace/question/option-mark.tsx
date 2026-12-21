'use client';

import { Check, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { OptionMark } from '@/lib/workspace/answer-part';

export const OPTION_MARK: Record<OptionMark, string> = {
  plain: '',
  picked: 'border-primary bg-brand-soft/40',
  right: 'border-positive/30 bg-positive/10',
  wrong: 'border-warning/40 bg-warning-soft text-warning-soft-foreground',
  rest: 'opacity-55',
};

export function MarkIcon({ mark }: { mark: OptionMark }) {
  if (mark === 'right') return <Check className="mt-0.5 size-4 shrink-0 text-positive" aria-label="Right" />;
  if (mark === 'wrong') return <X className="mt-0.5 size-4 shrink-0" aria-label="Wrong" />;
  return null;
}

/** The round or square box before an option, as the kind picks one or many. */
export function Indicator({ multi, on }: { multi: boolean; on: boolean }) {
  if (multi) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          'mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-sm border border-muted-foreground',
          on && 'border-primary bg-primary text-primary-foreground',
        )}
      >
        {on ? <Check className="size-3" strokeWidth={3} /> : null}
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        'mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-muted-foreground shadow-xs',
        on && 'border-primary',
      )}
    >
      {on ? <span className="size-2 rounded-full bg-primary" /> : null}
    </span>
  );
}
