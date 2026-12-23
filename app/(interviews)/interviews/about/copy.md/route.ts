import { interviewsAboutMarkdownResponse } from '@/lib/interviews/markdown-response';

/** How it works as Markdown, for agents: the proxy answers `/interviews/about.md` from here. */
export async function GET() {
  return interviewsAboutMarkdownResponse();
}
