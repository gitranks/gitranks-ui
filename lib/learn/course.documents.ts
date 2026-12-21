import type {
  LearnCourse,
  LearnCourseCard,
  LearnCourseMineCard,
  LearnLessonFixesListed,
  LearnLessonListItem,
} from './course.types';
import * as courseGql from './graphql/course.generated';
import type { LearnProject } from './project-paths';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

export const LearnCoursesDocument = doc<{ learnCourses: LearnCourseCard[] }>(courseGql.LearnCoursesDocument);

export const LearnLessonsDocument = doc<{ learnLessons: LearnLessonListItem[] }>(courseGql.LearnLessonsDocument);

export const LearnLessonsFixesListedDocument = doc<{ learnLessons: LearnLessonFixesListed[] }>(
  courseGql.LearnLessonsFixesListedDocument,
);

export const LearnCourseDocument = doc<{ learnCourse: LearnCourse | null }, { slug: string }>(
  courseGql.LearnCourseDocument,
);

export const LearnProjectCourseDocument = doc<{ learnProjectCourse: LearnCourse | null }, LearnProject>(
  courseGql.LearnProjectCourseDocument,
);

export const LearnProjectOpenIssuesDocument = doc<
  { learnProjectCourse: { openIssues: number | null } | null },
  LearnProject
>(courseGql.LearnProjectOpenIssuesDocument);

export const LearnCoursesMineDocument = doc<{ learnCoursesMine: LearnCourseMineCard[] | null }>(
  courseGql.LearnCoursesMineDocument,
);

export const LearnSetupLevelDocument = doc<{ learnSetupOfMine: { level: number | null } | null }>(
  courseGql.LearnSetupLevelDocument,
);

export const SendLearnCourseFeedbackDocument = doc<
  { sendLearnFeedback: boolean | null },
  { course: string; good: boolean }
>(courseGql.SendLearnCourseFeedbackDocument);
