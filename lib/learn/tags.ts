import { type LearnProject, partsOf } from './project-paths';
import { isContentSlug } from './route-parsers';
import { type PrRef, parsePrLink } from '@/lib/workspace/pr-feedback';

/** The cache tag of every page that lists the courses. */
export const LEARN_COURSES_TAG = 'learn:courses';
/** A course's cache tag: its page, and every lesson's page in it. */
export const learnCourseTag = (slug: string) => `learn:course:${slug}`;
/** A lesson's cache tag. */
export const learnLessonTag = (slug: string) => `learn:lesson:${slug}`;
/** The cache tag of every list of merged fixes. */
export const LEARN_FIXES_TAG = 'learn:fixes';
/**
 * One fix's cache tag, by its pull request, in lower case (GitHub's names are not case-sensitive): every public page
 * of the fix carries it, its two views, its walkthrough and its answers page.
 */
export const learnFixTag = ({ nameWithOwner, number }: PrRef) => `learn:fix:${nameWithOwner.toLowerCase()}#${number}`;

/**
 * The cache tag of a project's Learn card, on its repository's or its organisation's page:
 * `learn:entity:repo:<owner>/<name>` or `learn:entity:org:<login>`, in lower case (GitHub's names are not
 * case-sensitive, and an address keeps the case the visitor typed).
 */
export function learnEntityTag(project: LearnProject): string {
  const parts = partsOf(project);
  return parts.kind === 'repo'
    ? `learn:entity:repo:${parts.owner.toLowerCase()}/${parts.name.toLowerCase()}`
    : `learn:entity:org:${parts.login.toLowerCase()}`;
}

/**
 * A Learn card's tag as the API sends it: lower case, a login of GitHub's characters (up to 39, older logins with
 * hyphens anywhere), and a repository's name of up to 100 of its characters, never `.` or `..`.
 */
const ENTITY_TAG = /^learn:entity:(?:repo:[a-z0-9-]{1,39}\/(?!\.\.?$)[a-z0-9._-]{1,100}|org:[a-z0-9-]{1,39})$/;

/**
 * A fix's cache tag as the API may send it, `learn:fix:<owner>/<repo>#<number>` in any case, written the way the
 * fix's pages carry it; null for anything else.
 */
export function learnFixTagOf(tag: string): string | null {
  const ref = /^learn:fix:(.*)$/s.exec(tag)?.[1];
  const pr = ref === undefined ? null : parsePrLink(ref);
  return pr && ref === `${pr.nameWithOwner}#${pr.number}` ? learnFixTag(pr) : null;
}

/**
 * A Learn cache tag as the API sends it to expire: `learn:courses`, a course's, a lesson's, `learn:fixes`, a fix's
 * (see `learnFixTagOf`), or a project's Learn card's (see `learnEntityTag`).
 */
export function isLearnTag(tag: string): boolean {
  if (tag === LEARN_COURSES_TAG || tag === LEARN_FIXES_TAG) return true;
  if (learnFixTagOf(tag) !== null || ENTITY_TAG.test(tag)) return true;
  const slug = /^learn:(?:course|lesson):(.*)$/s.exec(tag)?.[1];
  return slug !== undefined && isContentSlug(slug);
}
