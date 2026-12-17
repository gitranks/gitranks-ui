import type { Session } from 'next-auth';

import { INTERVIEWS_ACTION_STATUS, type InterviewsActionError, type InterviewsActionResult } from './interviews-action';
import { PERSONAL_NO_STORE, personalReadResponse, personalViewerOf, personalWrite } from '@/lib/personal/route';

/*
 * What Interviews' routes under `/api/me/interviews` share: the session's own person, never one named in the request;
 * answers no shared cache keeps; and a write's answer with the status of its refusal (`INTERVIEWS_ACTION_STATUS`).
 */

/** Every answer of a personal route: never kept, by the browser or a shared cache. */
export const INTERVIEWS_NO_STORE = PERSONAL_NO_STORE;

/** The signed-in person's GitHub login; none signed out, and for a session that needs a new sign-in. */
export const interviewsViewerOf = personalViewerOf;

/** A read's answer: `{ [key]: value }`, never kept. */
export const interviewsReadResponse = personalReadResponse;

/**
 * A write's route: the signed-in person and the JSON body, then `write`. Signed out, `SIGNED_OUT` (401) without asking
 * the API; a body that is not JSON, `INVALID` (400).
 */
export const interviewsWrite = <T>(
  req: Request & { auth: Session | null },
  write: (githubLogin: string, body: Record<string, unknown>) => Promise<InterviewsActionResult<T>>,
) => personalWrite<T, InterviewsActionError>(req, write, INTERVIEWS_ACTION_STATUS);
