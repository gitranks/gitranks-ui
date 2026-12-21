import type { IssueLessonFieldsFragment } from '@/lib/workspace/graphql/pull-request.generated';

/** One of the person's fixes merged on a day. */
export type LearnDayFix = {
  repo: string;
  issueNumber: number;
  number: number;
  title: string;
  lesson: IssueLessonFieldsFragment | null;
};

/** A walkthrough passed on a day: of another person's fix, or of their own (`mine`, maybe before it is sent). */
export type LearnDayWalkthrough = {
  repo: string;
  issueNumber: number;
  /** The pull request's number; null for their own fix before it is sent. */
  number: number | null;
  title: string;
  fixer: string;
  lesson: IssueLessonFieldsFragment | null;
  mine: boolean;
};

/** What a day of My progress gains from real fixes: the fixes merged, and the walkthroughs passed. */
export type LearnDayFixes = { fixesMerged: LearnDayFix[]; walkthroughs: LearnDayWalkthrough[] };
