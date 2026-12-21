import * as mineGql from './graphql/mine.generated';
import { doc } from './interviews.documents';
import type { InterviewNext, InterviewPlanMine, InterviewStopReason, InterviewsMine, InterviewsMyHome } from './types';

export const InterviewsMineDocument = doc<{ interviewsMine: InterviewsMine | null }>(mineGql.InterviewsMineDocument);

export const InterviewsMyHomeDocument = doc<{ interviewsMyHome: InterviewsMyHome | null }>(
  mineGql.InterviewsMyHomeDocument,
);

export const InterviewPlanMineDocument = doc<
  { interviewPlanMine: InterviewPlanMine | null },
  { company: string; plan: string }
>(mineGql.InterviewPlanMineDocument);

export const InterviewNextDocument = doc<
  { interviewNext: InterviewNext | null },
  { company: string; plan: string; after: string }
>(mineGql.InterviewNextDocument);

export const StartInterviewPlanDocument = doc<
  { startInterviewPlan: InterviewPlanMine | null },
  { company: string; plan: string }
>(mineGql.StartInterviewPlanDocument);

export const StopInterviewPlanDocument = doc<
  { stopInterviewPlan: InterviewPlanMine | null },
  { company: string; plan: string; reason: InterviewStopReason | null }
>(mineGql.StopInterviewPlanDocument);

export const ReportInterviewFactDocument = doc<
  { reportInterviewFact: boolean | null },
  { company: string; plan: string | null; fact: string; note: string }
>(mineGql.ReportInterviewFactDocument);
