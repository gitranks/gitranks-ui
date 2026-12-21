import type { BuildCourseFactsFieldsFragment } from './graphql/doors.generated';
import type { BuildProjectPageFieldsFragment } from './graphql/projects.generated';
import { buildProjectPath } from './paths';
import { courseRowsOf } from './project-courses';
import { buildProjectMarkdownOf } from './project-markdown';

/** A copy's headers: Markdown, kept a minute, never indexed (the page itself is). */
const MARKDOWN_HEADERS = {
  'Content-Type': 'text/markdown; charset=utf-8',
  'Cache-Control': 'public, max-age=60, s-maxage=60',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
} as const;

/**
 * A project's Markdown copy, as its page answers: an address that is no live project (missing, removed, a draft, or a
 * read that failed) answers 404, as the page does. The Learn courses that help carry their lines and lessons when
 * Learn's list answers, their names alone otherwise.
 */
export async function buildProjectMarkdownResponse(
  project: () => Promise<BuildProjectPageFieldsFragment | null>,
  courseFacts: () => Promise<BuildCourseFactsFieldsFragment[]>,
): Promise<Response> {
  const found = await project().catch(() => null);
  if (!found) {
    return new Response('No such project.\n', {
      status: 404,
      headers: { ...MARKDOWN_HEADERS, 'Cache-Control': 'no-store' },
    });
  }
  const facts = found.courses.length ? await courseFacts().catch(() => []) : [];
  return new Response(buildProjectMarkdownOf(found, courseRowsOf(found, facts)), {
    headers: { ...MARKDOWN_HEADERS, Link: `<${buildProjectPath(found.slug)}>; rel="canonical"` },
  });
}
