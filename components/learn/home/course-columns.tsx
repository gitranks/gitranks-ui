import type { Route } from 'next';
import Link from 'next/link';

import { CourseStats } from '@/components/learn/courses/course-card';
import { PHONE_LINK } from '@/components/workspace/phone-link';
import type { CourseSection, CourseSectionKind, LearnCourseCard } from '@/lib/learn/course.types';
import { COURSE_SECTION_IDS } from '@/lib/learn/courses-sections';
import { moreCoursesWordsOf } from '@/lib/learn/home';
import { LEARN_COURSES_PATH } from '@/lib/learn/paths';
import { projectLanguageOf } from '@/lib/learn/project-course';
import { courseHrefOf } from '@/lib/learn/project-paths';
import { cn } from '@/lib/utils';

/*
 * Courses by kind, one column each: on Learn home (Other courses, the first five of each kind and a link to the rest)
 * and on Learn's landing.
 */

const EYEBROW = 'text-xs font-semibold tracking-wider text-muted-foreground uppercase';

/** A column of courses; on Learn home, with how many of its courses are left out. */
type ColumnSection = CourseSection & { more?: number };

/**
 * Under a column of courses: on Learn home, the link to the courses left out of it ("19 more topics"), which opens All
 * courses at the column's section; then the column's line.
 */
function CourseColumnFoot({ section }: { section: ColumnSection }) {
  const more = section.more ?? 0;
  return (
    <>
      {more > 0 ? (
        <Link
          href={`${LEARN_COURSES_PATH}#${COURSE_SECTION_IDS[section.kind]}` as Route}
          className={cn('self-start text-sm font-semibold text-link hover:underline', PHONE_LINK)}
          data-course-column-more=""
        >
          {moreCoursesWordsOf({ kind: section.kind, more })} →
        </Link>
      ) : null}
      <p className="m-0 text-xs text-muted-foreground">{section.sub}</p>
    </>
  );
}

/** A project course's main language, beside its name in a column. */
const languageOf = (course: LearnCourseCard) => (course.project ? projectLanguageOf(course.project) : null);

/** A column's short title on Learn home. */
const SHORT_SECTION_TITLES: Record<CourseSectionKind, string> = {
  TOPIC: 'Topics',
  LANGUAGE: 'Languages',
  PROJECT: 'Projects',
  INTERVIEWS: 'Interviews',
};

/** One course of a column: its name (a project course's with its main language), then its lessons and numbers. */
function CourseRow({ course }: { course: LearnCourseCard }) {
  return (
    <li className="flex min-w-0 flex-col gap-0.5">
      <Link
        href={courseHrefOf(course)}
        className="truncate text-sm font-semibold hover:underline max-sm:min-h-11 max-sm:leading-11"
      >
        {course.name}
        {languageOf(course) ? <span className="font-normal text-muted-foreground"> · {languageOf(course)}</span> : null}
      </Link>
      <CourseStats course={course} mine={null} />
    </li>
  );
}

/**
 * Courses by kind, one column each, and each kind's line under its courses; on Learn home, a link to the ones left out.
 * `full`: the landing's titles ("Topics, in any language"); else the short ones Learn home uses.
 */
export function CourseColumns({ sections, full = false }: { sections: readonly ColumnSection[]; full?: boolean }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" data-course-columns="">
      {sections.map((section) => (
        <div key={section.kind} className="flex min-w-0 flex-col gap-3" data-course-column={section.kind}>
          <h3 className={cn(EYEBROW, 'm-0')}>{full ? section.title : SHORT_SECTION_TITLES[section.kind]}</h3>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {section.courses.map((course) => (
              <CourseRow key={course.slug} course={course} />
            ))}
          </ul>
          <CourseColumnFoot section={section} />
        </div>
      ))}
    </div>
  );
}
