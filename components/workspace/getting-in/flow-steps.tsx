import { Check } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { FlowSide } from '@/lib/workspace/getting-in/getting-in';

/** Each flow's steps, in order, by their fixed names. */
export const FLOW_STEPS: Record<FlowSide, readonly [string, string]> = {
  contribute: ['Your agent', 'Your first issue'],
};

/** A step's number in its flow: 1 or 2; 3, after the last step of a two-step flow, draws every step done. */
export type FlowStepNumber = 1 | 2 | 3;

/** A flow's strip: Contribute's by its side, or Learn's onboarding and Build's start, which name their own steps. */
export type FlowStrip = { side: FlowSide; steps?: undefined } | { side: 'learn' | 'build'; steps: readonly string[] };

/**
 * The flow's one line of numbered steps: those before the current one checked, the current one filled (and named for
 * assistive tech as the current step), later ones outlined. It wraps on a phone.
 */
export function FlowSteps({ current, ...strip }: FlowStrip & { current: FlowStepNumber }) {
  const names = strip.side === 'contribute' ? FLOW_STEPS[strip.side] : strip.steps;
  return (
    <ol aria-label="Steps" className="flex flex-wrap items-center gap-x-6 gap-y-2" data-flow-steps={strip.side}>
      {names.map((name, index) => {
        const number = index + 1;
        const state = number < current ? 'done' : number === current ? 'current' : 'next';
        return (
          <li
            key={name}
            aria-current={state === 'current' ? 'step' : undefined}
            data-step-state={state}
            className={cn(
              'flex items-center gap-2 text-sm',
              state === 'current' ? 'font-semibold text-foreground' : 'text-muted-foreground',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'flex size-5 shrink-0 items-center justify-center rounded-full border font-mono text-xs',
                state === 'current' && 'border-primary bg-primary text-primary-foreground',
              )}
            >
              {state === 'done' ? <Check className="size-3" /> : number}
            </span>
            {state === 'done' ? <span className="sr-only">Done: </span> : null}
            {name}
          </li>
        );
      })}
    </ol>
  );
}
