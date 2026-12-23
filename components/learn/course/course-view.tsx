'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { Fragment, useCallback, useMemo, useRef, useState, useSyncExternalStore } from 'react';

import { type CourseBoxCalls, CourseBoxesRow } from './course-boxes';
import type { CourseDoors } from './course-doors';
import { CourseHeader, CourseProgressLine } from './course-header';
import { type CourseLessonsView, CourseList, CourseSquares, CourseToolbar } from './course-lessons';
import { CourseLegend } from './course-marks';
import { ProjectFoot } from './project-course-parts';
import { useCoursePageKeys } from './use-course-keys';
import { useKeyHints } from '@/lib/course-kit/use-key-hints';
import type { LearnCourseCard } from '@/lib/learn/course';
import { countWords, footCoursesOf, lessonsWords } from '@/lib/learn/course';
import { type CoursePerson, courseBoxesOf } from '@/lib/learn/course-boxes';
import { type CourseCompanyOwn, type CourseInterviews, companyPlansBoxesOf } from '@/lib/learn/course-interviews';
import {
  type CourseFilter,
  courseSearchOf,
  filterCountsOf,
  passesFilter,
  searchQueryOf,
} from '@/lib/learn/course-search';
import { courseSquareOf, mineBySlugOf } from '@/lib/learn/course-squares';
import type { LearnCourseFieldsFragment, LearnGroupLessonFieldsFragment } from '@/lib/learn/graphql/course.generated';
import type { LearnCourseMineFieldsFragment } from '@/lib/learn/graphql/lesson-page.generated';
import { LEARN_COURSES_PATH } from '@/lib/learn/paths';
import { courseHrefOf, courseMarkdownHrefOf, courseProjectOf, learnProjectIssuesPath } from '@/lib/learn/project-paths';
import { useExampleLanguage } from '@/lib/learn/use-example-language';

/** The view a learner last picked, kept in this browser for every course. */
export const COURSE_VIEW_KEY = 'gitranks:learn:course-view:v1';

const viewListeners = new Set<() => void>();

function readView(): CourseLessonsView {
  try {
    return window.localStorage.getItem(COURSE_VIEW_KEY) === 'squares' ? 'squares' : 'list';
  } catch {
    return 'list';
  }
}

function subscribeView(listener: () => void) {
  viewListeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    viewListeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function pickView(view: CourseLessonsView) {
  try {
    window.localStorage.setItem(COURSE_VIEW_KEY, view);
  } catch {
    // A browser that keeps nothing still switches for this page.
  }
  for (const listener of viewListeners) listener();
}

/** Everything a course's page draws from: plain data and the page's calls. */
export type CourseViewProps = {
  course: LearnCourseFieldsFragment;
  /** The signed-in person's side; null for a visitor. */
  mine: LearnCourseMineFieldsFragment | null;
  /** The other courses, named in the footer. */
  others: readonly LearnCourseCard[];
  calls: CourseBoxCalls;
  /** Who looks at the course while `mine` is null: a visitor (the default), or a session whose side is pending or did not come. */
  person?: CoursePerson;
  /** The check takes the highlight and Enter: a course not started, for an experienced developer. */
  checkFirst?: boolean;
  /** The learner's main language, once their side brings it: the examples open in it when the course has it. */
  mainLanguage?: string | null;
  /** The open issues of the learner's list for lessons of the course: the third box, while there are some. */
  openIssues?: number | null;
  /** A project course's open issues to fix, the same for everyone: linked in its line of facts, while there are some. */
  projectIssues?: number | null;
  /**
   * What Interviews shows on the course: the companies whose plans use it, "Asked at" on its groups, and a company's
   * own course. None for anyone Interviews is not open to: the page is then today's.
   */
  interviews?: CourseInterviews | null;
  /** What another section draws on the page, from the route; left out, the page draws none of it. */
  doors?: CourseDoors;
  /** For the catalogue: a state drawn as it stands. */
  drawn?: { view?: CourseLessonsView; filter?: CourseFilter; query?: string; openCard?: string };
  hints?: boolean;
};

/**
 * A course's page under the site's header: its head, the three boxes, the bar over the lessons, the lessons
 * as a list by group or as squares, and the footer. A visitor sees the course; a learner sees it marked with their own
 * side, filters it, and may switch to the Squares view (never on a phone).
 */
export function CourseView({
  course,
  mine,
  others,
  calls,
  person = 'visitor',
  checkFirst = false,
  mainLanguage = null,
  openIssues = null,
  projectIssues = null,
  interviews = null,
  doors,
  drawn = {},
  hints: hintsGiven,
}: CourseViewProps) {
  const live = useKeyHints();
  const hints = hintsGiven ?? live;
  const learner = mine !== null;
  const stored = useSyncExternalStore(subscribeView, readView, () => 'list' as const);
  const [picked, setPicked] = useState<CourseLessonsView | null>(drawn.view ?? null);
  const view = learner ? (picked ?? stored) : 'list';
  const [filter, setFilter] = useState<CourseFilter>(drawn.filter ?? 'all');
  const [query, setQuery] = useState(drawn.query ?? '');
  const [language, pickLanguage] = useExampleLanguage(course.languages, mainLanguage);
  const inputRef = useRef<HTMLInputElement>(null);
  const clear = useCallback(() => setQuery(''), []);
  useCoursePageKeys({ inputRef, onClear: clear });

  const own = useMemo(() => mineBySlugOf(mine), [mine]);
  const next = mine?.next?.slug ?? null;
  const squareOf = useCallback(
    (lesson: LearnGroupLessonFieldsFragment) => courseSquareOf(lesson, own.get(lesson.slug), next),
    [own, next],
  );
  const q = searchQueryOf(query);
  const found = useMemo(() => courseSearchOf(course.groups, q), [course.groups, q]);
  const foundLessons = useMemo(() => found.flatMap((group) => group.lessons), [found]);
  const counts = filterCountsOf(foundLessons, squareOf);
  const foundSlugs = useMemo(() => new Set(foundLessons.map((lesson) => lesson.slug)), [foundLessons]);
  const visible = (lesson: LearnGroupLessonFieldsFragment) =>
    foundSlugs.has(lesson.slug) && passesFilter(squareOf(lesson), filter);
  // A company's own course has its plans where other courses have the check.
  const boxes = companyPlansBoxesOf(courseBoxesOf(course, mine, { checkFirst, person, openIssues }), interviews?.own);
  // "Fix a real issue" on a project course leads to the Issues of its project.
  const project = courseProjectOf(course);
  const issuesHref = project ? learnProjectIssuesPath(project) : undefined;
  const shownCount = foundLessons.filter((lesson) => passesFilter(squareOf(lesson), filter)).length;
  const nothing = shownCount === 0;
  // What the search and the filter leave, said to a screen reader as it changes; nothing while the whole course shows.
  const status = q || filter !== 'all' ? (nothing ? 'No lesson found.' : `${lessonsWords(shownCount)} shown.`) : '';

  // With nothing to show, the same words and the way back on every width, in the list and in the Squares view.
  const nothingBox = nothing ? (
    <p className="m-0 rounded-xl border bg-card p-5 text-sm text-muted-foreground" data-course-nothing="">
      {q ? <>No lesson of this course matches “{q}”. </> : <>No lesson here for this filter. </>}
      <button
        type="button"
        className="font-medium text-link hover:underline"
        onClick={() => {
          setQuery('');
          setFilter('all');
          // The button goes with the nothing it explains: the search field takes the focus, where a new search starts.
          inputRef.current?.focus();
        }}
      >
        Show all lessons
      </button>
    </p>
  ) : null;
  const list = nothing ? null : (
    <CourseList
      found={found}
      squareOf={squareOf}
      mine={own}
      learner={learner}
      query={q}
      filter={filter}
      interviews={interviews}
    />
  );

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 pt-7 pb-16" data-course={course.slug}>
      <CourseHeader
        course={course}
        language={language}
        onLanguage={pickLanguage}
        projectIssues={projectIssues}
        interviews={interviews}
        Door={doors?.Line}
      />
      <CourseBoxesRow
        boxes={boxes}
        slug={course.slug}
        hints={hints}
        calls={calls}
        issuesHref={issuesHref}
        Further={doors?.Further}
      />
      <div className="flex flex-col gap-3">
        <CourseProgressLine course={course} mine={mine} />
        <CourseToolbar
          learner={learner}
          filter={filter}
          counts={counts}
          onFilter={setFilter}
          query={query}
          onQuery={setQuery}
          view={view}
          onView={(chosen) => {
            setPicked(chosen);
            pickView(chosen);
          }}
          hints={hints}
          inputRef={inputRef}
        />
        {learner ? <CourseLegend /> : null}
        <p className="sr-only" role="status" data-course-status="">
          {status}
        </p>
      </div>
      {nothingBox}
      {view === 'squares' ? (
        <>
          {/* A phone has the list only. */}
          {list ? <div className="sm:hidden">{list}</div> : null}
          <div className="max-sm:hidden">
            <CourseSquares
              groups={course.groups}
              squareOf={squareOf}
              mine={own}
              visible={visible}
              openCard={drawn.openCard ?? null}
              interviews={interviews ?? null}
            />
          </div>
        </>
      ) : (
        list
      )}
      {course.project ? (
        <ProjectFoot project={course.project} markdown={courseMarkdownHrefOf(course)} />
      ) : interviews?.own ? (
        <>
          <CompanyCoursePlans own={interviews.own} />
          <CompanyCourseFooter course={course} own={interviews.own} />
        </>
      ) : (
        <CourseFooter course={course} others={others} />
      )}
    </main>
  );
}

/** Who wrote the course, its Markdown copy, and five other courses (its own kind first) with a link to the rest. */
function CourseFooter({ course, others }: { course: LearnCourseCard; others: readonly LearnCourseCard[] }) {
  const { shown: rest, more } = footCoursesOf(course, others);
  return (
    <p className="m-0 text-xs text-muted-foreground">
      Written and checked by GitRanks ·{' '}
      <a href={courseMarkdownHrefOf(course)} className="hover:underline">
        Markdown version
      </a>
      {rest.length ? (
        <>
          {' · Other courses: '}
          {rest.map((other, index) => (
            <Fragment key={other.slug}>
              {index > 0 ? ', ' : null}
              <Link href={courseHrefOf(other)} className="hover:underline">
                {other.name}
              </Link>
            </Fragment>
          ))}
          {more > 0 ? (
            <>
              {' and '}
              <Link href={LEARN_COURSES_PATH} className="hover:underline" data-course-foot-more="">
                {countWords(more)} more
              </Link>
            </>
          ) : null}
        </>
      ) : null}
    </p>
  );
}

/** A company's own course: the interview plans it prepares for, each a link, under the company's own page. */
function CompanyCoursePlans({ own }: { own: CourseCompanyOwn }) {
  if (!own.planLinks.length) return null;
  return (
    <section className="flex flex-col gap-2" aria-labelledby="course-company-plans" data-course-company-plans="">
      <h2 id="course-company-plans" className="m-0 text-base font-semibold">
        <Link href={own.plansHref as Route} className="hover:underline">
          {own.company.name} interview process
        </Link>
      </h2>
      <p className="m-0 text-sm text-muted-foreground">The rounds of each interview, in order:</p>
      <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-1.5 p-0 text-sm">
        {own.planLinks.map((plan) => (
          <li key={plan.href}>
            <Link href={plan.href as Route} prefetch={false} className="text-link hover:underline">
              {plan.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A company's own course: who wrote it from what, the day its facts were checked, how we research, its Markdown copy. */
function CompanyCourseFooter({ course, own }: { course: LearnCourseCard; own: CourseCompanyOwn }) {
  return (
    <p className="m-0 text-xs text-muted-foreground" data-course-foot="company">
      Written by GitRanks from what {own.company.name} states and what candidates report
      {own.checked ? ` · Facts checked ${own.checked}` : null}
      {' · '}
      <Link href={own.researchHref as Route} className="hover:underline">
        How we research
      </Link>
      {' · '}
      <a href={courseMarkdownHrefOf(course)} className="hover:underline">
        Markdown version
      </a>
    </p>
  );
}
