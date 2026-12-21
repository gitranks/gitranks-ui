import * as publicGql from './graphql/public.generated';
import { doc } from './interviews.documents';
import type {
  InterviewCompanyPage,
  InterviewPlanPage,
  InterviewsForCourse,
  InterviewsForCourses,
  InterviewsHome,
} from './types';

export const InterviewsHomeDocument = doc<{ interviewsHome: InterviewsHome | null }>(publicGql.InterviewsHomeDocument);

export const InterviewCompanyDocument = doc<{ interviewCompany: InterviewCompanyPage | null }, { company: string }>(
  publicGql.InterviewCompanyDocument,
);

export const InterviewPlanDocument = doc<
  { interviewPlan: InterviewPlanPage | null },
  { company: string; plan: string }
>(publicGql.InterviewPlanDocument);

export const InterviewsForCoursesDocument = doc<{ interviewsForCourses: InterviewsForCourses | null }>(
  publicGql.InterviewsForCoursesDocument,
);

export const InterviewsForCourseDocument = doc<{ interviewsForCourse: InterviewsForCourse | null }, { course: string }>(
  publicGql.InterviewsForCourseDocument,
);
