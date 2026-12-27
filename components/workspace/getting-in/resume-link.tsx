'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { type ComponentProps, useEffect, useState } from 'react';

import type { FlowSide } from '@/lib/workspace/getting-in/getting-in';
import { resumeHrefOf } from '@/lib/workspace/getting-in/getting-in-bookmark';
import { readFlowBookmark } from '@/lib/workspace/getting-in/kept-bookmark';

/**
 * A landing's one button: a plain link to the server's step (`href`, the same for every visitor), swapped after the
 * page loads for this browser's bookmark when that is where the person resumes (`resumeHrefOf`). With `hiddenAt`, nothing is drawn
 * while the person would start at that step: only one partway has a way back.
 */
export function ResumeLink({
  side,
  href,
  signedIn,
  hiddenAt,
  ...props
}: Omit<ComponentProps<typeof Link>, 'href'> & { side: FlowSide; href: Route; signedIn: boolean; hiddenAt?: Route }) {
  const [to, setTo] = useState<Route>(href);
  useEffect(() => {
    setTo(resumeHrefOf({ side, server: href, signedIn, bookmark: readFlowBookmark(side) }));
  }, [side, href, signedIn]);
  if (to === hiddenAt) return null;
  return <Link href={to} prefetch={false} {...props} />;
}
