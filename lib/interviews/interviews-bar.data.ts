import 'server-only';

import { InterviewsBarDocument, type InterviewsBarFieldsFragment } from './graphql/interviews.generated';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

/** Interviews' bar for a signed-in person: null when Interviews is not open to them, and on any failure. Never kept. */
export async function loadInterviewsBar(githubLogin: string): Promise<InterviewsBarFieldsFragment | null> {
  try {
    const { interviewsBar } = await graphqlDirect(InterviewsBarDocument, undefined, { source: 'ssr', githubLogin });
    return interviewsBar ?? null;
  } catch {
    return null;
  }
}
