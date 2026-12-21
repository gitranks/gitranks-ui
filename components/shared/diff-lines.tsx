import type { PatchLineKind } from '@/lib/text/patch';

/** Each kind of diff line's colours. */
export const LINE_CLASSES: Record<PatchLineKind, string> = {
  hunk: 'bg-brand-soft text-brand-soft-foreground',
  context: 'text-foreground/80',
  add: 'bg-positive/10 text-foreground',
  del: 'bg-negative/10 text-foreground',
  note: 'text-muted-foreground italic',
  commit: 'border-y bg-muted/60 font-sans text-xs font-medium text-muted-foreground',
};

/** A file's lines added and removed: `+3 −1`. */
export function Counts({ added, removed }: { added: number; removed: number }) {
  return (
    <span className="font-mono text-xs whitespace-nowrap">
      <span className="text-positive">+{added}</span> <span className="text-negative">−{removed}</span>
    </span>
  );
}
