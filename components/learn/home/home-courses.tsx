'use client';

import Link from 'next/link';

import { CourseColumns } from '@/components/learn/home/course-columns';
import { MyCourseCard } from '@/components/learn/my-progress/my-courses';
import { PHONE_LINK } from '@/components/workspace/ui/phone-link';
import { type LearnHomeRead, otherSectionsOf, totalsLineOf } from '@/lib/learn/home';
import { LEARN_COURSES_PATH, LEARN_PROGRESS_PATH } from '@/lib/learn/paths';
import { cn } from '@/lib/utils';

const H2 = 'm-0 text-xl font-semibold';

/** Other courses: the courses not started, by kind; left out when there are none. */
export function OtherCourses({ home }: { home: LearnHomeRead }) {
  const sections = otherSectionsOf(home);
  if (!sections.length) return null;
  return (
    <section className="flex flex-col gap-4" aria-labelledby="other-courses" data-home-section="other">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="other-courses" className={H2}>
          Other courses
        </h2>
        <Link href={LEARN_COURSES_PATH} className={cn('text-sm font-semibold text-link hover:underline', PHONE_LINK)}>
          All courses
        </Link>
      </div>
      <CourseColumns sections={sections} />
    </section>
  );
}

/** Your courses: the totals, a card for each course started, and a card to add one. */
export function YourCourses({ home, today }: { home: LearnHomeRead; today: string }) {
  if (!home.courses.length) return null;
  const totals = totalsLineOf(home);
  return (
    <section className="flex flex-col gap-4" aria-labelledby="your-courses" data-home-section="yours">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 id="your-courses" className={H2}>
            Your courses
          </h2>
          {totals ? (
            <span className="text-sm text-muted-foreground" data-home-totals="">
              {totals}
            </span>
          ) : null}
        </div>
        <Link href={LEARN_PROGRESS_PATH} className={cn('text-sm font-semibold text-link hover:underline', PHONE_LINK)}>
          Your progress
        </Link>
      </div>
      <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2 lg:grid-cols-3" data-my-courses="">
        {home.courses.map((mine) => (
          <MyCourseCard key={mine.course.slug} mine={mine} today={today} />
        ))}
        <li className="flex min-w-0 flex-col gap-2 rounded-xl border border-dashed p-5" data-add-course="">
          <h3 className="m-0 text-lg font-semibold">Add a course</h3>
          <p className="m-0 text-sm text-muted-foreground">
            A topic or a language. You can follow as many as you like.
          </p>
          <Link
            href={LEARN_COURSES_PATH}
            className={cn('mt-auto self-start text-sm font-semibold text-link hover:underline', PHONE_LINK)}
          >
            See all courses →
          </Link>
        </li>
      </ul>
    </section>
  );
}
