import type { FC, ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** A landing section: eyebrow, title, intro and an optional link on the right. */
export const LandingSection: FC<{
  id: string;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}> = ({ id, eyebrow, title, intro, action, children, className }) => (
  <section aria-labelledby={id} className={cn('flex flex-col gap-6 py-12 lg:gap-8 lg:py-20', className)}>
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex max-w-3xl flex-col gap-2">
        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{eyebrow}</span>
        <h2 id={id} className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">
          {title}
        </h2>
        {intro && <p className="text-muted-foreground">{intro}</p>}
      </div>
      {action && <div className="shrink-0 text-sm">{action}</div>}
    </div>
    {children}
  </section>
);
