import 'server-only';

import { cacheLife, cacheTag } from 'next/cache';

import {
  BuildCourseFactsDocument,
  type BuildCourseFactsFieldsFragment,
  BuildSharedBuiltDocument,
  type BuildSharedRowFieldsFragment,
} from './graphql/doors.generated';
import { BUILD_PROJECTS_TAG } from './paths';
import { LEARN_COURSES_TAG, skillsTag } from '@/lib/cache/tags';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

/*
 * The public reads behind a shared build and a project's courses. Each is cached and never throws: a failed read says
 * so, and is kept for minutes.
 */

/** A read's answer, or `failed` when the API could not be read. */
export type SharedRead<T> = { value: T; failed: boolean };

/**
 * A person's built projects as their public Skills page lists them: none when the page is not public. Kept fifteen
 * minutes, as the Skills page is, under that page's tag: a hidden page's builds stop being shared at once.
 */
export async function loadSharedBuilt(login: string): Promise<SharedRead<BuildSharedRowFieldsFragment[]>> {
  'use cache';
  cacheTag(skillsTag(login));
  try {
    const { skillsPage } = await graphqlDirect(BuildSharedBuiltDocument, { login }, { source: 'ssr' });
    cacheLife('quarterHour');
    return { value: skillsPage?.built ?? [], failed: false };
  } catch {
    cacheLife('minutes');
    return { value: [], failed: true };
  }
}

/**
 * Every live Learn course's line and lessons, for the courses a project names; none on a failed read. Kept for hours,
 * an empty list (no course live, or a deploy in between) for minutes, under the courses' tag too, so a change to a
 * course's lessons reaches a project's page.
 */
export async function loadBuildCourseFacts(): Promise<BuildCourseFactsFieldsFragment[]> {
  'use cache';
  cacheTag(BUILD_PROJECTS_TAG, LEARN_COURSES_TAG);
  try {
    const { learnCourses } = await graphqlDirect(BuildCourseFactsDocument, {}, { source: 'ssr' });
    if (learnCourses.length) cacheLife('hours');
    else cacheLife('minutes');
    return learnCourses;
  } catch {
    cacheLife('minutes');
    return [];
  }
}
