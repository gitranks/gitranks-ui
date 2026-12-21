'use client';

import Link from 'next/link';
import { signIn } from 'next-auth/react';

import { CheckMessage, type CheckMode, CheckPending } from './check-parts';
import { useFocusOnShow } from '@/components/learn/player/use-page-keys';
import { Button } from '@/components/ui/button';
import { IDENTITY_PROVIDER } from '@/lib/auth/auth-providers';
import { type CheckSide, checkVisitorTextOf, type KnownGroup } from '@/lib/learn/check';
import type { LearnCourseFieldsFragment } from '@/lib/learn/graphql/course.generated';
import { checkPath, coursePath, learnKnownPath } from '@/lib/learn/paths';
import { learnSetupHrefOf } from '@/lib/workspace/path-matchers';

/** Where the page stands: not known yet, a visitor, a read that failed, no check offered, the run, or the sheet. */
export type Personal =
  | { kind: 'pending' }
  | { kind: 'visitor' }
  | { kind: 'failed' }
  | { kind: 'missing' }
  | { kind: 'run'; check: CheckSide; sitting: number; mainLanguage: string | null }
  | { kind: 'sheet'; groups: KnownGroup[]; kept: string[]; check: string | null; sitting: number };

/** The pages with no question and no sheet: waiting, signing in, a read that failed, and no check offered. */
export function CheckStill({
  personal,
  course,
  mode,
  onReload,
}: {
  personal: Personal;
  course: LearnCourseFieldsFragment;
  mode: CheckMode;
  onReload: () => void;
}) {
  const titleRef = useFocusOnShow<HTMLHeadingElement>(personal.kind !== 'pending');
  if (personal.kind === 'visitor') {
    return (
      <CheckMessage
        state="visitor"
        titleRef={titleRef}
        title={mode === 'known' ? 'What you know needs an account' : 'The check needs an account'}
        text={
          mode === 'known'
            ? 'It keeps the lessons you already know, so you start further in. Without an account there is nowhere to keep them.'
            : checkVisitorTextOf(course)
        }
      >
        <Button
          type="button"
          size="lg"
          className="min-h-11 font-semibold"
          onClick={() => {
            const back = mode === 'known' ? learnKnownPath(course.slug) : checkPath(course.slug);
            signIn(IDENTITY_PROVIDER, { redirectTo: learnSetupHrefOf(back) }).catch(() => {});
          }}
        >
          Sign in with GitHub
        </Button>
      </CheckMessage>
    );
  }
  if (personal.kind === 'failed') {
    return (
      <CheckMessage
        state="failed"
        titleRef={titleRef}
        title={mode === 'known' ? 'What you know did not load' : 'Your check did not load'}
        text="Your progress is safe; we could not read it just now. Try again in a minute."
      >
        <Button type="button" size="lg" className="min-h-11 font-semibold" onClick={onReload}>
          Try again
        </Button>
      </CheckMessage>
    );
  }
  if (personal.kind === 'missing') {
    return (
      <CheckMessage
        state="missing"
        titleRef={titleRef}
        title="This course has no check just now"
        text="The check comes back once every group of the course is open again. Its lessons are still open to you."
      >
        <Button asChild size="lg" className="min-h-11 font-semibold">
          <Link href={coursePath(course.slug)}>Back to the course</Link>
        </Button>
      </CheckMessage>
    );
  }
  return <CheckPending />;
}
