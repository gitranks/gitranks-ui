/** Why a person stops a plan, in the order the question offers them; none when they skip it. */
export const INTERVIEW_STOP_REASONS = [
  'only_looking',
  'interview_over',
  'another_plan',
  'does_not_fit',
  'something_else',
] as const;
export type InterviewStopReason = (typeof INTERVIEW_STOP_REASONS)[number];
