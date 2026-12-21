import type { LearnCourseCard } from './course.types';

/** A company as the list names it: its slug, its name, and whether it has a logo. */
export type CoursesCompany = { slug: string; name: string; logo: boolean };

/**
 * A course one company's plans use: the names of the rounds it prepares for, whether it prepares for every round the
 * company's plans prepare for (`everyRound`), and how many of its live lessons.
 */
export type CoursesCompanyCourse = { slug: string; rounds: string[]; everyRound: boolean; lessons: number };

/** What the list of all courses shows of Interviews. */
export type CoursesInterviews = {
  /** The top five companies, in order, for the row under the search. */
  top: CoursesCompany[];
  /** Every company with its other names and the courses its plans use. */
  companies: { company: CoursesCompany; otherNames: string[]; courses: CoursesCompanyCourse[] }[];
  /** The courses of the section Interviews, in order, each with its company: none for Interview skills. */
  section: { course: LearnCourseCard; company: CoursesCompany | null }[];
};

/** How one company's plans use a course, as its card says it: the company, then "Coding interviews · 48 lessons". */
export type CourseCompanyUse = { company: CoursesCompany; line: string };
