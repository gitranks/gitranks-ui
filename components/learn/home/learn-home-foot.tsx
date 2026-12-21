'use client';

import Link from 'next/link';

import { PHONE_LINK } from '@/components/workspace/ui/phone-link';
import { LEARN_ISSUES_PATH } from '@/lib/learn/learn-links';
import { LEARN_ABOUT_PATH, LEARN_MAINTAINERS_PATH } from '@/lib/learn/learn-path';
import { cn } from '@/lib/utils';

/** The foot: how Learn works, the page for maintainers, and Issues, where your agent fixes a real one. */
export function LearnHomeFoot() {
  const link = cn('font-semibold text-link hover:underline', PHONE_LINK);
  return (
    <footer
      className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t pt-6 text-sm text-muted-foreground"
      data-home-foot=""
    >
      <Link href={LEARN_ABOUT_PATH} className={link}>
        How Learn works
      </Link>
      <span aria-hidden="true">·</span>
      <Link href={LEARN_MAINTAINERS_PATH} className={link}>
        For maintainers
      </Link>
      <span aria-hidden="true">·</span>
      <Link href={LEARN_ISSUES_PATH} className={link}>
        Fix a real issue with your agent
      </Link>
    </footer>
  );
}
