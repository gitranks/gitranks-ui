'use client';

import type { ComponentProps } from 'react';

import { type ActionMarkers, Action as HomeAction, HomeBox } from '@/components/workspace/ui/home-box';
import type { HomeFixState, HomeThirdBox } from '@/lib/learn/real-issues';

/** Learn home's keys find a box's action by these marks (`useCoursePageKeys`): Enter's, and the review's R. */
const COURSE_KEYS: ActionMarkers = { enter: 'data-course-enter', key: 'data-course-key' };

/** A box: lit, plain, or quiet; the third box says its kind and where its fix stands. */
export function Box({
  kind,
  state,
  ...props
}: Omit<ComponentProps<typeof HomeBox>, 'data-third-box' | 'data-third-fix'> & {
  /** The third box's kind (a fix of the person's, the open issues, or none open), and where its fix stands. */
  kind?: HomeThirdBox['kind'];
  state?: HomeFixState;
}) {
  return <HomeBox {...props} data-third-box={kind} data-third-fix={state} />;
}

export const Action = (props: Omit<ComponentProps<typeof HomeAction>, 'markers'>) => (
  <HomeAction {...props} markers={COURSE_KEYS} />
);
