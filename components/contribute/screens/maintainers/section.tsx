import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export const H2 = 'text-2xl font-semibold tracking-tight text-balance md:text-[28px] md:leading-tight';

const SUB = 'max-w-[44rem] text-[15px] leading-relaxed text-muted-foreground';

export const CARD = 'gap-3 rounded-xl p-5 shadow-none';

export const MUTED = 'rounded-xl bg-muted/50 p-5';

export const SMALL = 'text-[13px] leading-normal text-muted-foreground';

export function Section({
  id,
  title,
  text,
  className,
  children,
}: {
  id: string;
  title: string;
  text?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('flex scroll-mt-6 flex-col gap-6', className)}>
      <div className="flex flex-col gap-2">
        <h2 id={`${id}-title`} className={H2}>
          {title}
        </h2>
        {text ? <p className={SUB}>{text}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function Dot({ children, small = false }: { children: ReactNode; small?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex flex-none items-center justify-center rounded-full bg-primary/10 font-bold text-primary',
        small ? 'size-8 text-[13px]' : 'size-9 text-sm',
      )}
    >
      {children}
    </span>
  );
}

export function Mark({ ok }: { ok: boolean }) {
  return ok ? (
    <span aria-hidden="true" className="flex-none font-bold text-positive">
      ✓
    </span>
  ) : (
    <span aria-hidden="true" className="flex-none font-bold text-negative">
      ×
    </span>
  );
}
