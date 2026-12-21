import { Check } from 'lucide-react';
import Link from 'next/link';

import { DEPTH_CLASS, Figure, Swatch } from './progress-frame';
import { Button } from '@/components/ui/button';
import {
  COURSE_KIND_LABELS,
  countWords,
  courseBarLabelOf,
  courseBarOf,
  courseCardStandingOf,
} from '@/lib/learn/course';
import type { LearnCourseMineCardFieldsFragment } from '@/lib/learn/graphql/course.generated';
import { learnLessonPath } from '@/lib/learn/learn-links';
import { coursesLineOf, finishedWordsOf } from '@/lib/learn/my-progress';
import { coursePath, learnReviewPath } from '@/lib/learn/paths';

/** "3 courses started, 1 of them finished". */
export function CoursesLine({ courses }: { courses: readonly LearnCourseMineCardFieldsFragment[] }) {
  const line = coursesLineOf(courses);
  if (!line) return null;
  return (
    <>
      <Figure count={line.started} /> {line.started === 1 ? 'course' : 'courses'} started
      {line.finished !== null ? (
        <>
          , <Figure count={line.finished} /> of them finished
        </>
      ) : null}
    </>
  );
}

/** A started course: its kind and how far, its name, its bar and depths, what is due, then its next lesson or "Finished". */
export function MyCourseCard({ mine, today }: { mine: LearnCourseMineCardFieldsFragment; today: string }) {
  const { course } = mine;
  // No "0 of 86 learned": a course with lessons marked as known only says so in its legend.
  const standing = mine.learned > 0 ? courseCardStandingOf(mine, course.lessons) : null;
  const bar = courseBarOf(mine, course.lessons);
  const finished = mine.finishedAt ? finishedWordsOf(mine.finishedAt, today) : null;
  const legend = [
    mine.practised > 0 ? { kind: 'practised' as const, words: `${countWords(mine.practised)} practised` } : null,
    mine.mastered > 0 ? { kind: 'mastered' as const, words: `${countWords(mine.mastered)} mastered` } : null,
    mine.known > 0 ? { kind: 'known' as const, words: `${countWords(mine.known)} marked as known` } : null,
  ].filter((each) => each !== null);
  return (
    <li className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-5" data-my-course={course.slug}>
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-foreground">
          {COURSE_KIND_LABELS[course.kind]}
        </span>
        {standing?.learned ? (
          <span className="text-sm whitespace-nowrap text-muted-foreground" data-course-standing="">
            {standing.all ? 'All ' : null}
            <Figure count={standing.learned.count ?? 0} />
            {standing.learned.words}
          </span>
        ) : null}
      </div>
      <h3 className="m-0 text-lg font-semibold">
        <Link href={coursePath(course.slug)} className="hover:underline">
          {course.name}
        </Link>
      </h3>
      <span
        className="flex h-2 w-full overflow-hidden rounded-full bg-muted"
        role="img"
        aria-label={courseBarLabelOf(mine, course.lessons)}
      >
        {bar.map((part) => (
          <span key={part.kind} className={DEPTH_CLASS[part.kind]} style={{ width: `${part.share}%` }} />
        ))}
      </span>
      <div className="flex min-h-[22px] flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        {legend.map((each) => (
          <span key={each.kind} className="inline-flex items-center gap-1.5">
            <Swatch kind={each.kind} size={10} />
            <span>{each.words}</span>
          </span>
        ))}
        {mine.due > 0 ? (
          <Link
            href={learnReviewPath(course.slug)}
            className="rounded-full border border-foreground px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-foreground hover:bg-accent"
            data-course-due=""
          >
            {countWords(mine.due)} due now
            <span className="sr-only"> in the review</span>
          </Link>
        ) : null}
      </div>
      <div className="mt-auto flex items-end justify-between gap-3">
        {finished ? (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-positive" data-course-finished="">
            <Check className="size-4" aria-hidden="true" />
            {finished}
          </span>
        ) : mine.next ? (
          <span className="flex min-w-0 flex-col">
            <span className="text-xs text-muted-foreground">Next lesson</span>
            <Link href={learnLessonPath(mine.next.slug)} className="truncate text-sm font-medium hover:underline">
              {mine.next.title}
            </Link>
          </span>
        ) : (
          <span />
        )}
        <Button asChild variant="outline" size="sm" className="shrink-0 max-sm:min-h-11">
          <Link href={coursePath(course.slug)}>
            Open course<span className="sr-only">: {course.name}</span>
          </Link>
        </Button>
      </div>
    </li>
  );
}

/** The view Courses: a card for each course started, in the order they were started. */
export function CoursesList({
  courses,
  today,
}: {
  courses: readonly LearnCourseMineCardFieldsFragment[];
  today: string;
}) {
  if (!courses.length) return null;
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2 lg:grid-cols-3" data-my-courses="">
      {courses.map((mine) => (
        <MyCourseCard key={mine.course.slug} mine={mine} today={today} />
      ))}
    </ul>
  );
}
