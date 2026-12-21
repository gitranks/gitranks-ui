import { doc } from './build.documents';
import * as doorsGql from './graphql/doors.generated';
import type { BuildCourseFacts } from './project-courses';
import type { BuildSharedRow } from './share-card';

export const BuildSharedBuiltDocument = doc<
  { skillsPage: { built?: BuildSharedRow[] | null } | null },
  { login: string }
>(doorsGql.BuildSharedBuiltDocument);

export const BuildCourseFactsDocument = doc<{ learnCourses: BuildCourseFacts[] }>(doorsGql.BuildCourseFactsDocument);
