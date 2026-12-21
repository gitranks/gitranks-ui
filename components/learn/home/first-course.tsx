'use client';

import Link from 'next/link';

import { Action, Box } from './learn-home-box';
import { CourseStats } from '@/components/learn/courses/course-card';
import { Eyebrow, Text, Title } from '@/components/workspace/ui/home-box';
import { PHONE_LINK } from '@/components/workspace/ui/phone-link';
import type { LearnSetupFieldsFragment } from '@/lib/learn/graphql/setup.generated';
import { kindLabelOf, type LearnHomeRead, SUGGESTED_REASON_WORDS, suggestedForOf } from '@/lib/learn/home';
import { LEARN_COURSES_PATH, LEARN_SETUP_PATH } from '@/lib/learn/paths';
import { courseHrefOf } from '@/lib/learn/project-paths';
import { cn } from '@/lib/utils';

/** A new learner's first pick: the suggested courses, the first lit, in the boxes' place. */
export function FirstCourse({
  home,
  setup,
  hints,
}: {
  home: LearnHomeRead;
  setup: Pick<LearnSetupFieldsFragment, 'mainLanguage' | 'otherLanguages' | 'level'> | null;
  hints: boolean;
}) {
  const forWhom = suggestedForOf(setup);
  return (
    <section className="flex flex-col gap-4" data-home-first-course="">
      <div className="flex flex-col gap-1">
        <h1 className="m-0 text-2xl font-semibold">Pick your first course</h1>
        {forWhom ? (
          <p className="m-0 text-sm text-muted-foreground">
            {forWhom} ·{' '}
            <Link href={LEARN_SETUP_PATH} className={cn('font-semibold text-link hover:underline', PHONE_LINK)}>
              Change
            </Link>
          </p>
        ) : null}
      </div>
      {home.suggested.length ? (
        <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-3" data-suggested="">
          {home.suggested.map(({ course, reason }, index) => (
            <li key={course.slug} className="min-w-0">
              <Box lit={index === 0}>
                {reason ? <Eyebrow>{SUGGESTED_REASON_WORDS[reason]}</Eyebrow> : null}
                <span className="self-start rounded-full border px-2.5 py-0.5 text-xs font-semibold">
                  {kindLabelOf(course)}
                </span>
                <Title>{course.name}</Title>
                {course.covers ? <Text>{course.covers}</Text> : null}
                <CourseStats course={course} mine={null} />
                <Action lit={index === 0} hints={hints} href={courseHrefOf(course)}>
                  Start this course
                </Action>
              </Box>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 text-sm text-muted-foreground">
          <Link href={LEARN_COURSES_PATH} className={cn('font-semibold text-link hover:underline', PHONE_LINK)}>
            See all courses
          </Link>{' '}
          and start the one you like.
        </p>
      )}
    </section>
  );
}
