import type { FC, ReactNode } from 'react';

export const Container: FC<{ children: ReactNode; className?: string }> = ({ children, className }) => (
  <div className={`mx-auto w-full max-w-7xl px-4 ${className ?? ''}`}>{children}</div>
);
