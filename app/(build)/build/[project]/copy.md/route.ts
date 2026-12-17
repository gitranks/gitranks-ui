import { loadBuildProject } from '@/lib/build/project.data';
import { buildProjectMarkdownResponse } from '@/lib/build/project-markdown-response';
import { loadBuildCourseFacts } from '@/lib/build/share.data';

/**
 * A project's Markdown copy, for agents: the proxy answers `/build/<project>.md` from here, since a page and a route
 * handler cannot share the `[project]` segment.
 */
export async function GET(_request: Request, { params }: RouteContext<'/build/[project]/copy.md'>) {
  const { project } = await params;
  return buildProjectMarkdownResponse(() => loadBuildProject(project), loadBuildCourseFacts);
}
