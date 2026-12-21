import { type CourseGate, checkGateOf, courseGateOf, projectCourseGateOf } from './course-gate';
import { type FixGate, fixByAttemptRouteGateOf, fixRouteGateOf, fixViewRouteGateOf } from './fix-gate';
import { issuesShowFixedRedirectOf } from './issues-view';
import { isLearnAboutPath, isLearnPath, LEARN_PATH, lessonRouteOf } from './learn-path';
import { LESSON_MISSING_PATH, type LessonGate, lessonGateOf } from './lesson-gate';
import { LEARN_COURSE_MISSING_PATH, LEARN_SETUP_PATH } from './paths';
import { realProjectsGateOf } from './real-projects-gate';
import {
  checkRouteOf,
  courseRouteOf,
  isLearnFixRemovedPath,
  learnCourseMarkdownRouteOf,
  learnFixByAttemptOf,
  learnFixRouteOf,
  learnFixViewOf,
  learnIssuesMarkdownRouteOf,
  learnLandingMarkdownRouteOf,
  learnLessonMarkdownRouteOf,
  learnProjectCourseMarkdownRouteOf,
  learnProjectCourseRouteOf,
  realProjectsRouteOf,
} from './route-parsers';
import { ALL, type Invalid, markdownCopy, READ, type RouteState, rule, type Section } from '@/lib/proxy/rules';
import { hasSession } from '@/lib/proxy/session';
import { requestContributeAccess } from '@/lib/workspace/preview-gate';

/** A person's own Learn pages, read for them alone: progress, review and a course's check. */
const OWN_PAGE = /^\/learn\/(?:progress|review|check\/[^/]+)\/?$/;

/** A gate's answer as the address's: `missing` is the 404 page it shows, `moved` the status of its redirects. */
function stateOf(
  gate: LessonGate | CourseGate | FixGate,
  { missing, moved, keepSearch = true }: { missing?: string; moved: 307 | 308; keepSearch?: boolean },
): RouteState {
  switch (gate.kind) {
    case 'page':
      return { kind: 'page' };
    case 'missing':
      return { kind: 'missing', path: missing };
    case 'gone':
      return { kind: 'gone', path: gate.path, status: gate.status };
    case 'removed':
      return { kind: 'gone', path: gate.path, status: 410 };
    case 'redirect':
      return { kind: 'moved', path: gate.path, status: moved, keepSearch };
  }
}

/** A course that moved is at its new address for good. */
const COURSE = { missing: LEARN_COURSE_MISSING_PATH, moved: 308 } as const;
/** A fix's address leads on for now only: its pull request opens, and answers are shared again. */
const FIX = { moved: 307 } as const;

const COURSE_NOT_FOUND: Invalid = { invalid: { kind: 'missing', path: LEARN_COURSE_MISSING_PATH } };
const NOT_FOUND: Invalid = { invalid: { kind: 'missing' } };

/**
 * Learn's addresses. Its pages stream, so their own `notFound()` comes after a 200: a page that can be missing, gone or
 * moved is asked for here first. No such answer is kept by a shared cache: a lesson or a course comes back, and a new
 * one may take a free address.
 */
export const learnSection: Section = {
  name: 'learn',
  claims: ({ pathname }) => isLearnPath(pathname) || learnLandingMarkdownRouteOf(pathname) !== null,
  rules: [
    markdownCopy("a lesson's Markdown copy", ({ pathname }) => learnLessonMarkdownRouteOf(pathname)),
    markdownCopy("a course's Markdown copy, and that of all courses", ({ pathname }) =>
      learnCourseMarkdownRouteOf(pathname),
    ),
    markdownCopy("a project course's Markdown copy", ({ pathname }) => learnProjectCourseMarkdownRouteOf(pathname)),
    markdownCopy("the landing's Markdown copy", ({ pathname }) => learnLandingMarkdownRouteOf(pathname)),
    rule({
      name: "Issues' fixed view as some links spell it, `show=fixed`: the one address, `fixed=1`",
      methods: ALL,
      match: ({ pathname, search }) => issuesShowFixedRedirectOf(pathname, search),
      after: (path) => ({ kind: 'moved', path, status: 308, keepSearch: false }),
    }),
    // With neither a merged fix nor an open issue the view is not made: it goes to the lesson or the course (their
    // copy), for now only, since an issue or a fix may come any day. A read that failed or was slow lets the page
    // answer.
    rule({
      name: "a lesson's or a course's view in real projects, and its Markdown copy",
      methods: READ,
      match: ({ pathname }) => realProjectsRouteOf(pathname),
      async ask(view) {
        const path = await realProjectsGateOf(view);
        return path ? { kind: 'moved', path, status: 307, keepSearch: false } : { kind: 'page' };
      },
    }),
    markdownCopy("the Markdown copies of Issues and of a lesson's or a course's view of it", ({ pathname, search }) =>
      learnIssuesMarkdownRouteOf(pathname, search),
    ),
    // A walkthrough's old address, and an old result page, go for good to the fix's page and the person's answers there.
    rule({
      name: "a lesson's page and its result pages",
      methods: READ,
      match: ({ pathname }) => lessonRouteOf(pathname),
      async ask(lesson) {
        const gate = await lessonGateOf(lesson);
        const forGood = gate.kind === 'redirect' && gate.permanent;
        return stateOf(gate, { missing: LESSON_MISSING_PATH, moved: forGood ? 308 : 307 });
      },
    }),
    rule({
      name: "a course's page",
      methods: READ,
      match: ({ pathname }) => courseRouteOf(pathname),
      ask: async (course) => stateOf(await courseGateOf(course), COURSE),
    }),
    rule({
      name: "a project course's page, asked for by its project",
      methods: READ,
      match({ pathname }) {
        const project = learnProjectCourseRouteOf(pathname);
        return project === 'invalid' ? COURSE_NOT_FOUND : project;
      },
      ask: async (project) => stateOf(await projectCourseGateOf(project), COURSE),
    }),
    rule({
      name: "a course's check: moved, the new course's check",
      methods: READ,
      match: ({ pathname }) => checkRouteOf(pathname),
      ask: async (course) => stateOf(await checkGateOf(course), COURSE),
    }),
    rule({
      name: "the removed fixes' page, which only a fix's own gate shows",
      methods: READ,
      match: ({ pathname }) => (isLearnFixRemovedPath(pathname) ? NOT_FOUND : null),
    }),
    rule({
      name: "a fix's walkthrough and a person's answers: another spelling goes to the API's",
      methods: READ,
      match({ pathname }) {
        const fix = learnFixRouteOf(pathname);
        return fix === 'invalid' ? NOT_FOUND : fix;
      },
      ask: async (fix) => stateOf(await fixRouteGateOf(fix), FIX),
    }),
    rule({
      name: "the footer's address by attempt, which only leads on",
      methods: READ,
      match({ pathname }) {
        const attempt = learnFixByAttemptOf(pathname);
        return attempt === 'invalid' ? NOT_FOUND : attempt;
      },
      ask: async ({ attemptId }) => stateOf(await fixByAttemptRouteGateOf(attemptId), { ...FIX, keepSearch: false }),
    }),
    rule({
      name: 'a fix\'s own page, "Learn from it": with no such view, "How it was made"',
      methods: READ,
      match({ pathname }) {
        // The address by attempt has this shape too, and its own rule above.
        const view = learnFixByAttemptOf(pathname) ? null : learnFixViewOf(pathname);
        return view === 'invalid' ? NOT_FOUND : view;
      },
      ask: async (pr) => stateOf(await fixViewRouteGateOf(pr), FIX),
    }),
    // A visitor without a session is sent on to the landing, one address for one page. Every other Learn page is open
    // to everyone; a person's own pages ask a visitor to sign in themselves.
    rule({
      name: "how Learn works, a learner's page",
      methods: ALL,
      match: ({ pathname }, request) => (isLearnAboutPath(pathname) && !hasSession(request) ? LEARN_PATH : null),
      after: (path) => ({ kind: 'moved', path, status: 307, keepSearch: false }),
    }),
    // They have nothing to read for a company-managed GitHub account: it goes to Learn's setup, which says why it can't
    // be used.
    rule({
      name: "a person's own pages, for a company-managed account",
      methods: READ,
      match: ({ pathname }, request) => (OWN_PAGE.test(pathname) && hasSession(request) ? LEARN_SETUP_PATH : null),
      ask: async (path, request) =>
        (await requestContributeAccess(request)) === 'managed'
          ? { kind: 'moved', path, status: 307, keepSearch: false }
          : { kind: 'page' },
    }),
  ],
};
