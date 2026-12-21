import type { Route } from 'next';
import type { ComponentType, ReactNode } from 'react';

/** What "Go further" has from the course's page: the next course and the open issues, each when there is one. */
export type CourseFurtherParts = {
  next: { name: string; href: Route; lessons: number } | null;
  issues: { open: number; href: Route } | null;
};

/**
 * The places on a course's page another section draws in, which the route fills: Learn imports nothing of it. Each
 * draws nothing of its own for a visitor.
 */
export type CourseDoors = {
  /** The line under the course's row of facts. */
  Line: ComponentType<{ course: string }>;
  /** The last box of a finished course: `today` is its list as the page draws it without the door. */
  Further: ComponentType<{ course: string; parts: CourseFurtherParts; today: ReactNode }>;
};
