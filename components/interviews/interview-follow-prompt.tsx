import { FollowPrompt } from '@/components/shared/follow-prompt/follow-prompt';

/** The follow prompt under a guide (a company's page, a plan's), as wide as their column (`INTERVIEWS_COLUMN`). */
export const InterviewFollowPrompt = () => (
  <FollowPrompt placement="interview_guide" className="mx-auto mb-16 w-[calc(100%-2rem)] max-w-[828px]" />
);
