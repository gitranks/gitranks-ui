import { connection } from 'next/server';

import { loadInterviewsChanged, loadInterviewsHome } from '@/lib/interviews/home.data';
import { interviewsIndexResponse } from '@/lib/interviews/index-json';

/**
 * Every company and plan as JSON, for agents: the proxy answers `/interviews.json` from here. Asked per request, so a
 * list that could not be read is never fixed at build time.
 */
export async function GET() {
  await connection();
  return interviewsIndexResponse(loadInterviewsHome, loadInterviewsChanged);
}
