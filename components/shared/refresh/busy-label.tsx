import { Loader2 } from 'lucide-react';
import type { FC } from 'react';

/** What a button says while its press or its wait runs. The span keeps the button's width: one narrows around an icon. */
export const BusyLabel: FC<{ label: string }> = ({ label }) => (
  <>
    {label}
    <span aria-hidden>
      <Loader2 className="size-4 motion-safe:animate-spin" />
    </span>
  </>
);
