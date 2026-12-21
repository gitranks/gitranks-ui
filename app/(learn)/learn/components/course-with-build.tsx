'use client';

import type { ComponentProps } from 'react';

import { CourseBuildDoor, GoFurtherDoor } from '@/components/build/doors-gate';
import type { CourseDoors } from '@/components/learn/course/course-doors';
import { CourseLive } from '@/components/learn/course/course-live';

const DOORS: CourseDoors = { Line: CourseBuildDoor, Further: GoFurtherDoor };

/** A course's page with the doors into Build in their places. */
export function CourseWithBuild(props: Omit<ComponentProps<typeof CourseLive>, 'doors'>) {
  return <CourseLive {...props} doors={DOORS} />;
}
