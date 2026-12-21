'use client';

import Link from 'next/link';

import { LearnHomeFoot } from './learn-home-foot';
import { Button } from '@/components/ui/button';
import { PHONE_LINK } from '@/components/workspace/ui/phone-link';
import { LEARN_COURSES_PATH } from '@/lib/learn/paths';
import { cn } from '@/lib/utils';

/** Learn home when the person's answer could not be read: what happened, a way to try again, and the foot. */
export function LearnHomeError() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pt-7 pb-16" data-learn-home="error">
      <section className="flex flex-col items-start gap-3">
        <h1 className="m-0 text-2xl font-semibold">Learn home did not load</h1>
        <p className="m-0 text-muted-foreground">
          Your progress is safe; we could not read it just now. Try again in a minute.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Button asChild className="min-h-11 px-5 font-semibold">
            <a href="/learn">Try again</a>
          </Button>
          <Link href={LEARN_COURSES_PATH} className={cn('text-sm font-semibold text-link hover:underline', PHONE_LINK)}>
            See all courses
          </Link>
        </div>
      </section>
      <LearnHomeFoot />
    </main>
  );
}
