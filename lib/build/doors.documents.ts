import { doc } from './build.documents';
import * as doorsGql from './graphql/doors.generated';
import type { BuildProjectCard } from './types';

export const BuildCourseProjectsDocument = doc<{ buildCourseProjects: BuildProjectCard[] }, { course: string }>(
  doorsGql.BuildCourseProjectsDocument,
);

export const BuildLessonCourseDocument = doc<{ learnLesson: { course: { slug: string } } | null }, { slug: string }>(
  doorsGql.BuildLessonCourseDocument,
);
