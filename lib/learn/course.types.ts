import type { LearnCourseGroup, LearnDepth, LearnLessonLevel, LearnLessonLink } from './lesson-page';

/*
 * A course and the list of courses, as everyone reads them and as a learner's own side marks them: the rules the pages
 * of all courses and of a course draw, pure, so the pages, the copies and the specs agree.
 */

/**
 * A topic course works in any language; a language course is about one (or JavaScript and TypeScript together); a
 * project course is about one repository or one organisation, written by GitRanks from the project's docs and code; a
 * company course is about one company's interviews.
 */
export type LearnCourseKind = 'TOPIC' | 'LANGUAGE' | 'REPOSITORY' | 'ORG' | 'COMPANY';

/** The section a course belongs to beside the kinds: Interviews (a company course, Interview skills). */
export type LearnCourseSection = 'INTERVIEWS';

/**
 * The project a project course is about: its name on the page, its repository (`owner/name`) or its organisation, both
 * lower case, its main language, its GitHub address, whether GitRanks has a page for it, the short names of an
 * organisation's covered repositories (none for a repository's course), and the day it was last checked against the
 * code (`YYYY-MM-DD`).
 */
export type LearnCourseProject = {
  name: string;
  repo: string | null;
  org: string | null;
  language: string;
  githubUrl: string;
  onGitranks: boolean;
  covers: string[];
  checkedAt: string;
};

/**
 * A course's public numbers: each null until it is worth showing. `issuesFixed`, the merged fixes that used a lesson
 * of the course, is read by the course's own page and picture alone (null under 5).
 */
export type LearnCourseNumbers = { learners: number | null; goodShare: number | null; issuesFixed?: number | null };

/** A course as the list shows it. */
export type LearnCourseCard = {
  slug: string;
  name: string;
  kind: LearnCourseKind;
  covers: string;
  languages: string[];
  lessons: number;
  numbers: LearnCourseNumbers;
  /** The project of a project course; null or absent for a topic or a language course. */
  project?: LearnCourseProject | null;
  /** Its section beside the kinds; null or absent for a course of the kinds' sections. */
  section?: LearnCourseSection | null;
};

/** A course whole: its groups of lessons in order, and the course to take after it. */
export type LearnCourse = LearnCourseCard & {
  about: string;
  groups: LearnCourseGroup[];
  next: LearnCourseCard | null;
  checkOffered: boolean;
  changedAt: string;
};

/** A lesson as the list of every lesson gives it, for the search of all courses. */
export type LearnLessonListItem = {
  slug: string;
  title: string;
  level: LearnLessonLevel;
  course: LearnLessonLink;
  group: LearnLessonLink;
  paused: boolean;
  changedAt: string;
};

/**
 * Whether a live lesson has a listed merged fix, for the sitemap: null when the API could not say, and then its view is
 * left out.
 */
export type LearnLessonFixesListed = {
  slug: string;
  course: { slug: string };
  paused: boolean;
  fixesListed: boolean | null;
};

/** A lesson of the learner's side of a course. */
export type LearnCourseLessonMine = { slug: string; depth: LearnDepth; known: boolean; due: boolean };

/** Where the learner's check of a course stands. */
export type LearnCheckProgress = 'NONE' | 'UNFINISHED' | 'ENDED' | 'SAVED';

/** The learner's side of a course. `learned` counts every depth; `known`, the lessons marked and not learned. */
export type LearnCourseMine = {
  slug: string;
  /**
   * The person's own course, as the API says: a course they started in Learn. A lesson learned inside an interview
   * plan does not start it, so a course touched only through a plan is not their own though it has lessons learned.
   */
  started: boolean;
  learned: number;
  practised: number;
  mastered: number;
  known: number;
  due: number;
  lessons: LearnCourseLessonMine[];
  next: LearnLessonLink | null;
  check: { state: LearnCheckProgress; left: number };
  finishedAt: string | null;
  feedbackGood: boolean | null;
};

/** The learner's side of a course in the list. */
export type LearnCourseMineCard = Pick<
  LearnCourseMine,
  'learned' | 'practised' | 'mastered' | 'known' | 'due' | 'next' | 'finishedAt'
> & { course: LearnCourseCard };

/** One part of a line of counts: a number in the mono face, then its words; or words alone. */
export type CountPart = { count: number | null; words: string };

/* ------------------------------------------------------------------------------------------------------------------ */
/* All courses                                                                                                        */
/* ------------------------------------------------------------------------------------------------------------------ */

/** The sections of all courses: topics, languages, the courses about one project, and Interviews. */
export type CourseSectionKind = 'TOPIC' | 'LANGUAGE' | 'PROJECT' | 'INTERVIEWS';

/** A section of all courses: one kind, or the project courses of both kinds together. */
export type CourseSection = { kind: CourseSectionKind; title: string; sub: string; courses: LearnCourseCard[] };
