import { ChevronRight } from 'lucide-react';

import { planNotePartsOf } from '@/lib/interviews/plan-note';

/**
 * What the research says of the plan as a whole, before its rounds. The rest of a long note is a fold the browser opens
 * by itself, so the page holds every word of it and the first round stays near the top on a phone.
 */
export function PlanNote({ notes }: { notes: string | null | undefined }) {
  const note = planNotePartsOf(notes);
  if (!note) return null;
  return (
    <div
      data-plan-note=""
      className="flex flex-col gap-1 pt-1 text-sm leading-relaxed text-muted-foreground max-sm:leading-normal"
    >
      <p className="m-0">{note.lead}</p>
      {note.rest && (
        <details className="group/note">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-sm text-xs outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 group-open/note:font-semibold group-open/note:text-foreground [&::-webkit-details-marker]:hidden">
            <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 group-open/note:rotate-90" />
            Read more
          </summary>
          <p className="m-0 pt-1">{note.rest}</p>
        </details>
      )}
    </div>
  );
}
