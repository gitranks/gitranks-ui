import { Loader2 } from 'lucide-react';
import type { FC } from 'react';

/** What a button says while its press or its wait runs. */
export const BusyLabel: FC<{ label: string }> = ({ label }) => (
  <>
    {label}
    <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden />
  </>
);
