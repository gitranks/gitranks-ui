import type { LearnLessonLink } from './lesson-page';

/**
 * Which kind of page an address is: a lesson's or a course's by its slug, or a project course's by its project
 * (`repository` with `owner/name`, `org` with the login).
 */
export type LearnAddressKind = 'lesson' | 'course' | 'repository' | 'org';

/** What an address answers: live, paused, removed, moved (to `movedTo`), or missing (a draft, or never there). */
export type LearnAddressState = 'LIVE' | 'PAUSED' | 'REMOVED' | 'MOVED' | 'MISSING';

/**
 * An address's state, with the title and the course it had, for the page that says it is paused or removed. `path`
 * is the page's own address when it is not the one asked for (a project course asked for by its slug); `project`
 * says the page is a project course's or one of its lessons'. Both are left out by an API that does not send them.
 */
export type LearnAddress = {
  state: LearnAddressState;
  movedTo: string | null;
  title: string | null;
  course: LearnLessonLink | null;
  path?: string | null;
  project?: boolean | null;
};
