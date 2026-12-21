import type { Route } from 'next';

import { LEARN_PROJECT_COURSE_PAGE_BUILT } from './built-pages';
import { LEARN_ISSUES_PATH, repoSegments } from './learn-links';
import { coursePath, markdownPathOf } from './paths';

/**
 * The project a project course is about, as the API names it: a repository's `owner/name`, or an organisation's
 * login. Exactly one of the two.
 */
export type LearnProject = { repo: string; org?: never } | { org: string; repo?: never };

type ProjectParts = { kind: 'repo'; owner: string; name: string } | { kind: 'org'; login: string };

/** A project's parts; throws for a repository that is not one `owner/name`, or an empty login. */
export function partsOf(project: LearnProject): ProjectParts {
  if (project.repo !== undefined) {
    const [owner, name, ...rest] = project.repo.split('/');
    if (!owner || !name || rest.length)
      throw new Error(`A project course's repository is not owner/name: "${project.repo}"`);
    return { kind: 'repo', owner, name };
  }
  if (!project.org) throw new Error("A project course's organisation has no login");
  return { kind: 'org', login: project.org };
}

/**
 * A project course's page: `/learn/repos/<owner>/<name>` for a repository, `/learn/orgs/<login>` for an organisation.
 * Throws for a repository that is not one `owner/name`, or an empty login, as the paths below do.
 */
export function learnProjectCoursePath(project: LearnProject): Route {
  const parts = partsOf(project);
  return (
    parts.kind === 'repo' ? `/learn/repos/${repoSegments(parts)}` : `/learn/orgs/${encodeURIComponent(parts.login)}`
  ) as Route;
}
/** A project course's Markdown copy, at its page's address with `.md`. */
export const learnProjectCourseMarkdownPath = (project: LearnProject) =>
  markdownPathOf(learnProjectCoursePath(project));
/** The picture a posted link to a project course shows. */
export const learnProjectCourseCardPath = (project: LearnProject) => `${learnProjectCoursePath(project)}/card.png`;

/**
 * The Issues page narrowed to one project, `?repo=<owner>/<name>` or `?org=<login>`; with `fixed`, its merged fixes
 * (`fixed=1`).
 */
export function learnProjectIssuesPath(project: LearnProject, { fixed = false }: { fixed?: boolean } = {}): Route {
  const parts = partsOf(project);
  const narrowing = parts.kind === 'repo' ? `repo=${repoSegments(parts)}` : `org=${encodeURIComponent(parts.login)}`;
  return `${LEARN_ISSUES_PATH}?${narrowing}${fixed ? '&fixed=1' : ''}` as Route;
}

/** A course as a link names it: its slug, and its project when it is a project course. */
export type CourseRef = { slug: string; project?: { repo?: string | null; org?: string | null } | null };

/** The project a project course is about, as the paths take it; null for any other course. */
export function courseProjectOf(course: CourseRef): LearnProject | null {
  if (course.project?.repo) return { repo: course.project.repo };
  if (course.project?.org) return { org: course.project.org };
  return null;
}

/**
 * Where a link to a course leads: a project course's own address, `/learn/repos/<owner>/<name>` or
 * `/learn/orgs/<login>`, once those pages exist; any other course's, and a project the paths cannot name, at
 * `/learn/courses/<slug>` (which sends a project course on to its own address).
 */
export function courseHrefOf(course: CourseRef): Route {
  const project = LEARN_PROJECT_COURSE_PAGE_BUILT ? courseProjectOf(course) : null;
  if (project) {
    try {
      return learnProjectCoursePath(project);
    } catch {
      // A repository that is not one owner/name: the course's slug address still leads to it.
    }
  }
  return coursePath(course.slug);
}

/** A course's Markdown copy, at the address its links lead to, with `.md`. */
export const courseMarkdownHrefOf = (course: CourseRef) => markdownPathOf(courseHrefOf(course));

/** The picture a posted link to a course shows, beside the address its links lead to. */
export const courseCardHrefOf = (course: CourseRef) => `${courseHrefOf(course)}/card.png`;

/**
 * Where the proxy shows a project course that was removed (its 410) or paused (its 503): `_gone` is no GitHub
 * login's shape, so no project is ever under it.
 */
export function learnProjectCourseGonePath(project: LearnProject): Route {
  const parts = partsOf(project);
  return (
    parts.kind === 'repo'
      ? `/learn/repos/_gone/${repoSegments(parts)}`
      : `/learn/orgs/_gone/${encodeURIComponent(parts.login)}`
  ) as Route;
}

/** A project course's address as the API asks about it: `repository` with `owner/name`, or `org` with the login. */
export type LearnProjectRoute = { kind: 'repository' | 'org'; slug: string };

/** The project an address names, as the paths take it. */
export const projectOfRoute = (route: LearnProjectRoute): LearnProject =>
  route.kind === 'repository' ? { repo: route.slug } : { org: route.slug };

/** Where a project course's Markdown copy is answered from, since a page and a route handler cannot share a segment. */
export function learnProjectCourseMarkdownRoute(project: LearnProject): string {
  const parts = partsOf(project);
  return parts.kind === 'repo'
    ? `/api/learn/projects/repos/${repoSegments(parts)}/course.md`
    : `/api/learn/projects/orgs/${encodeURIComponent(parts.login)}/course.md`;
}
