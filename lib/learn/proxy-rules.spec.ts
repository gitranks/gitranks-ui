import { beforeEach, describe, expect, it, vi } from 'vitest';

import { learnSection } from './proxy-rules';
import { answersOf, copyAt, NOT_FOUND, PAGE, SESSION } from '@/__fixtures__/proxy-answers';

const { lesson, course, check, project, realProjects, fix, attempt, view, access } = vi.hoisted(() => ({
  lesson: vi.fn(async (_route: unknown): Promise<unknown> => null),
  course: vi.fn(async (_slug: unknown): Promise<unknown> => null),
  check: vi.fn(async (_slug: unknown): Promise<unknown> => null),
  project: vi.fn(async (_route: unknown): Promise<unknown> => null),
  realProjects: vi.fn(async (_route: unknown): Promise<string | null> => null),
  fix: vi.fn(async (_route: unknown): Promise<unknown> => null),
  attempt: vi.fn(async (_attemptId: string): Promise<unknown> => null),
  view: vi.fn(async (_pr: unknown): Promise<unknown> => null),
  access: vi.fn(async (_req: unknown) => 'hidden'),
}));
vi.mock('./lesson-gate', () => ({ LESSON_MISSING_PATH: '/learn/lessons/_missing', lessonGateOf: lesson }));
vi.mock('./course-gate', () => ({ courseGateOf: course, checkGateOf: check, projectCourseGateOf: project }));
vi.mock('./real-projects-gate', () => ({ realProjectsGateOf: realProjects }));
vi.mock('./fix-gate', () => ({
  fixRouteGateOf: fix,
  fixByAttemptRouteGateOf: attempt,
  fixViewRouteGateOf: view,
}));
vi.mock('@/lib/workspace/preview-gate', () => ({ requestContributeAccess: access }));

const answer = answersOf(learnSection);
const signedIn = (path: string) => answer(path, { cookie: SESSION });
const COOKIES = [undefined, SESSION];

const LESSON_MISSING = { kind: 'missing', path: '/learn/lessons/_missing' };
const COURSE_MISSING = { kind: 'missing', path: '/learn/courses/_missing' };
const moved = (status: 307 | 308, path: string, keepSearch = true) => ({ kind: 'moved', path, status, keepSearch });

beforeEach(() => {
  for (const gate of [lesson, course, check, project, fix, view]) {
    gate.mockReset();
    gate.mockResolvedValue({ kind: 'page' });
  }
  attempt.mockReset();
  attempt.mockResolvedValue({ kind: 'missing' });
  realProjects.mockReset();
  realProjects.mockResolvedValue(null);
  access.mockReset();
  access.mockResolvedValue('hidden');
});

describe("Learn's pages", () => {
  const PAGES = [
    '/learn',
    '/learn/',
    '/learn/courses',
    '/learn/issues',
    '/learn/profile',
    '/learn/attempts/A_1',
    '/learn/start/driftwood-js/driftwood/934',
    // The review, the check, Set up Learn and My progress ask a visitor to sign in themselves.
    '/learn/review',
    '/learn/check/algorithms',
    '/learn/setup',
    '/learn/progress',
  ];

  it.each(PAGES)('let a visitor without a session through to %s, asking nothing about them', async (path) => {
    expect(await answer(path)).toEqual(PAGE);
    expect(access).not.toHaveBeenCalled();
  });

  it("let a signed-in viewer through, asked about on the person's own pages alone", async () => {
    for (const path of [...PAGES, '/Learn/Attempts/A_1', '/learn/about']) {
      expect(await signedIn(path), path).toEqual(PAGE);
    }
    expect(access).toHaveBeenCalledTimes(3);
  });

  it("send a company-managed account from the person's own pages to Learn's setup, which says why", async () => {
    access.mockResolvedValue('managed');
    for (const path of ['/learn/progress', '/learn/review', '/learn/review/', '/learn/check/algorithms']) {
      expect(await signedIn(path), path).toEqual(moved(307, '/learn/setup', false));
    }
    for (const path of ['/learn/setup', '/learn/issues', '/learn/courses']) {
      expect(await signedIn(path), path).toEqual(PAGE);
    }
  });

  it.each(['/learn/about', '/learn/about/'])('send a visitor from %s to the landing', async (path) => {
    expect(await answer(path)).toEqual(moved(307, '/learn', false));
  });

  it('let everyone reach a shared lesson, its result pages and the page for maintainers', async () => {
    for (const path of [
      '/learn/maintainers',
      '/learn/maintainers/',
      '/learn/lessons/route-cache-miss-8f3k',
      '/learn/lessons/route-cache-miss-8f3k/',
      '/learn/lessons/route-cache-miss-8f3k/passes/octocat',
    ]) {
      expect(await answer(path), path).toEqual(PAGE);
    }
    expect(access).not.toHaveBeenCalled();
  });

  it('leave paths that only start alike alone', async () => {
    for (const path of ['/learning', '/learners/1']) expect(await answer(path), path).toEqual(PAGE);
  });
});

describe('a lesson', () => {
  it('is asked for before its page, a result with its login', async () => {
    await answer('/learn/lessons/route-cache-miss-8f3k/');
    await signedIn('/learn/lessons/route-cache-miss-8f3k/passes/octocat');
    expect(lesson.mock.calls).toEqual([
      [{ slug: 'route-cache-miss-8f3k' }],
      [{ slug: 'route-cache-miss-8f3k', login: 'octocat' }],
    ]);
  });

  it("missing, answers the lesson's 404, signed in or not, to a HEAD as to a GET", async () => {
    lesson.mockResolvedValue({ kind: 'missing' });
    for (const cookie of COOKIES) {
      for (const path of ['/learn/lessons/gone-1a2b', '/learn/lessons/gone-1a2b/passes/octocat']) {
        expect(await answer(path, { cookie }), path).toEqual(LESSON_MISSING);
      }
    }
    expect(await answer('/learn/lessons/gone-1a2b', { method: 'HEAD' })).toEqual(LESSON_MISSING);
  });

  it('paused or removed, answers its own page with a 503 or a 410', async () => {
    for (const status of [503, 410] as const) {
      lesson.mockResolvedValueOnce({ kind: 'gone', status, path: '/learn/lessons/_gone/sets' });
      expect(await answer('/learn/lessons/sets')).toEqual({ kind: 'gone', status, path: '/learn/lessons/_gone/sets' });
    }
  });

  it.each([
    // A walkthrough's old address, and a lesson of ours that moved.
    ['/learn/lessons/route-cache-miss-8f3k?from=pr', '/learn/fixes/acme/widgets/57'],
    ['/learn/lessons/sets?fact', '/learn/lessons/sets-in-one-pass'],
  ])('moved, sends %s to %s for good, with the query', async (path, to) => {
    lesson.mockResolvedValue({ kind: 'redirect', path: to, permanent: true });
    expect(await answer(path)).toEqual(moved(308, to));
    lesson.mockResolvedValue({ kind: 'redirect', path: to });
    expect(await answer(path)).toEqual(moved(307, to));
  });

  it("is not asked for on its page's form posts, nor on paths that are not its page", async () => {
    await answer('/learn/lessons/route-cache-miss-8f3k', { method: 'POST', cookie: SESSION });
    for (const path of ['/learn/lessons', '/learn/lessons/', '/learn/maintainers', '/learn/lessons/x/passes']) {
      await signedIn(path);
    }
    expect(lesson).not.toHaveBeenCalled();
  });

  it('has its pictures without being asked for', async () => {
    for (const cookie of COOKIES) {
      for (const picture of ['card.png', 'fact.png']) {
        expect(await answer(`/learn/lessons/route-cache-miss-8f3k/${picture}`, { cookie }), picture).toEqual(PAGE);
      }
    }
    expect(lesson).not.toHaveBeenCalled();
  });
});

describe('a course', () => {
  it('is open to everyone, with the list, the copies and the pictures', async () => {
    for (const cookie of COOKIES) {
      for (const path of [
        '/learn/courses',
        '/learn/courses/',
        '/learn/courses/algorithms',
        '/learn/courses/algorithms/',
        '/learn/courses/card.png',
        '/learn/courses/algorithms/card.png',
      ]) {
        expect(await answer(path, { cookie }), path).toEqual(PAGE);
      }
    }
  });

  it('is asked for before its page, and not for the list, its pictures or a form post', async () => {
    await answer('/learn/courses/algorithms/');
    await signedIn('/learn/courses/Algorithms');
    for (const path of ['/learn/courses', '/learn/courses/card.png', '/learn/courses/algorithms/card.png']) {
      await answer(path);
    }
    // The page a gone course is sent to, with its two segments, is not a course's page.
    await answer('/learn/courses/_gone/algorithms');
    await answer('/learn/courses/algorithms', { method: 'POST' });
    expect(course.mock.calls).toEqual([['algorithms'], ['Algorithms']]);
  });

  it("missing, answers the course's 404, signed in or not, to a HEAD as to a GET", async () => {
    course.mockResolvedValue({ kind: 'missing' });
    for (const cookie of COOKIES) {
      expect(await answer('/learn/courses/gone-course', { cookie })).toEqual(COURSE_MISSING);
    }
    expect(await answer('/learn/courses/gone-course', { method: 'HEAD' })).toEqual(COURSE_MISSING);
  });

  it('is what the pages of a gone or a missing course are asked as, reached directly', async () => {
    course.mockResolvedValue({ kind: 'missing' });
    for (const path of ['/learn/courses/_gone', '/learn/courses/_missing']) {
      expect(await answer(path), path).toEqual(COURSE_MISSING);
    }
    expect(course.mock.calls).toEqual([['_gone'], ['_missing']]);
  });

  it('paused or removed, answers its own page with a 503 or a 410', async () => {
    for (const status of [503, 410] as const) {
      const gone = { kind: 'gone', status, path: '/learn/courses/_gone/algorithms' };
      course.mockResolvedValueOnce(gone);
      expect(await answer('/learn/courses/algorithms')).toEqual(gone);
    }
  });

  it.each([
    ['/learn/courses/algorithms?from=learn', '/learn/courses/algorithms-and-data'],
    // A project course asked for by its slug.
    ['/learn/courses/django', '/learn/repos/django/django'],
  ])('moved, sends %s to %s for good, with the query', async (path, to) => {
    course.mockResolvedValue({ kind: 'redirect', path: to });
    expect(await answer(path)).toEqual(moved(308, to));
  });
});

describe("a course's check", () => {
  it("asks for its course before its page, and answers a missing one with the course's 404", async () => {
    check.mockResolvedValue({ kind: 'missing' });
    for (const cookie of COOKIES) expect(await answer('/learn/check/nope', { cookie })).toEqual(COURSE_MISSING);
    await answer('/learn/check/algorithms/');
    await answer('/learn/check/algorithms', { method: 'POST' });
    await answer('/learn/check');
    expect(check.mock.calls).toEqual([['nope'], ['nope'], ['algorithms']]);
    expect(course).not.toHaveBeenCalled();
  });

  it('goes to the new course\'s check for good when the course moved, "What you know" kept', async () => {
    check.mockResolvedValue({ kind: 'redirect', path: '/learn/check/algorithms-and-data' });
    expect(await signedIn('/learn/check/algorithms?known')).toEqual(moved(308, '/learn/check/algorithms-and-data'));
  });
});

describe('a project course', () => {
  it('is asked for by its project before its page, and not for its picture', async () => {
    await answer('/learn/repos/django/django');
    await signedIn('/learn/orgs/Kubernetes/');
    for (const path of [
      '/learn/repos/django/django/card.png',
      '/learn/repos/_gone/django/django',
      '/learn/orgs/_gone/k',
    ]) {
      await answer(path);
    }
    expect(project.mock.calls).toEqual([
      [{ kind: 'repository', slug: 'django/django' }],
      [{ kind: 'org', slug: 'Kubernetes' }],
    ]);
    expect(course).not.toHaveBeenCalled();
  });

  it("at an address that names no GitHub project is the course's 404 at once", async () => {
    for (const path of ['/learn/repos/_gone/django', '/learn/orgs/_gone', '/learn/orgs/a_b', '/learn/repos/-x/y']) {
      expect(await answer(path), path).toEqual(COURSE_MISSING);
    }
    expect(project).not.toHaveBeenCalled();
  });

  it('answers its states as a course does', async () => {
    const gone = { kind: 'gone', status: 410, path: '/learn/repos/_gone/django/django' };
    project.mockResolvedValueOnce(gone);
    expect(await answer('/learn/repos/django/django')).toEqual(gone);
    project.mockResolvedValueOnce({ kind: 'redirect', path: '/learn/repos/django/django' });
    expect(await answer('/learn/repos/Django/Django?from=learn')).toEqual(moved(308, '/learn/repos/django/django'));
    project.mockResolvedValueOnce({ kind: 'missing' });
    expect(await answer('/learn/orgs/nobody')).toEqual(COURSE_MISSING);
  });
});

describe('the Markdown copies', () => {
  it.each([
    ['/learn/lessons/route-cache-miss-8f3k.md', '/api/learn/lessons/route-cache-miss-8f3k/lesson.md'],
    ['/learn/courses/algorithms.md', '/api/learn/courses/algorithms/course.md'],
    ['/learn/courses.md', '/api/learn/courses/all.md'],
    ['/learn/repos/django/django.md', '/api/learn/projects/repos/django/django/course.md'],
    ['/learn/orgs/kubernetes.md', '/api/learn/projects/orgs/kubernetes/course.md'],
    ['/learn.md?x=1', '/api/learn/home.md'],
    ['/learn/issues.md?language=go&at=lesson', '/api/learn/issues.md?language=go'],
  ])('answer %s from its route handler, for anyone, asking no gate', async (path, route) => {
    for (const cookie of COOKIES) expect(await answer(path, { cookie })).toEqual(copyAt(route));
    for (const gate of [lesson, course, project]) expect(gate).not.toHaveBeenCalled();
  });

  it.each([
    '/learn/lessons/Route-Cache.md',
    '/learn/lessons/_gone.md',
    '/learn/lessons/a/b.md',
    '/learn/lessons/route-cache-miss-8f3k.md/x',
    '/learn/courses/a/b.md',
    '/learn/courses.md/x',
    // An old result page has no `.json` either.
    '/learn/lessons/route-cache-miss-8f3k/passes/Octo-cat.json',
    '/learn/lessons/route-cache-miss-8f3k.json',
    '/learn/lessons/route-cache-miss-8f3k/passes/octo.cat.json',
    '/learn/lessons/route%2Fcache/passes/octocat.json',
    '/learn/lessons/route-cache-miss-8f3k/passes/octocat.json/x',
    '/learn/lessons/route-cache-miss-8f3k/passes/octocat/x.json',
    '/learn/lessons/route-cache-miss-8f3k/passes/octocat.JSON',
  ])('are none at %s', async (path) => {
    expect(await answer(path)).toEqual(PAGE);
  });

  it("are none for a course's slug not shaped as ours, which the course's gate is asked about", async () => {
    for (const slug of ['Algorithms.md', '_gone.md']) {
      expect(await answer(`/learn/courses/${slug}`), slug).toEqual(PAGE);
      expect(course).toHaveBeenLastCalledWith(slug);
    }
  });
});

describe('Issues, and the views in real projects', () => {
  it('sends `show=fixed` on Issues to `fixed=1` for good, the rest of the query kept', async () => {
    expect(await answer('/learn/issues?repo=django/django&show=fixed')).toEqual(
      moved(308, '/learn/issues?repo=django/django&fixed=1', false),
    );
  });

  it('asks whether a view is made, on GET and HEAD only, for the page and its Markdown copy', async () => {
    await answer('/learn/lessons/sets-in-one-pass/real-world?fixed=1');
    await signedIn('/learn/courses/algorithms/real-world');
    await answer('/learn/lessons/sets-in-one-pass/real-world.md');
    await answer('/learn/lessons/sets-in-one-pass/real-world', { method: 'POST' });
    await answer('/learn/lessons/sets/real-world', { method: 'HEAD' });
    expect(realProjects.mock.calls.map(([route]) => route)).toEqual([
      { of: 'lesson', slug: 'sets-in-one-pass', markdown: false },
      { of: 'course', slug: 'algorithms', markdown: false },
      { of: 'lesson', slug: 'sets-in-one-pass', markdown: true },
      { of: 'lesson', slug: 'sets', markdown: false },
    ]);
  });

  it('sends a view that is not made to the lesson or the course for now, without the query', async () => {
    realProjects.mockResolvedValue('/learn/lessons/sets-in-one-pass');
    for (const cookie of COOKIES) {
      expect(await answer('/learn/lessons/sets-in-one-pass/real-world?open=1', { cookie })).toEqual(
        moved(307, '/learn/lessons/sets-in-one-pass', false),
      );
    }
    realProjects.mockResolvedValue('/learn/lessons/sets-in-one-pass.md');
    expect(await answer('/learn/lessons/sets-in-one-pass/real-world.md')).toEqual(
      moved(307, '/learn/lessons/sets-in-one-pass.md', false),
    );
  });

  it("lets a made view, or one the reads could not tell, go on: the page, or the copy's route handler", async () => {
    expect(await answer('/learn/lessons/sets-in-one-pass/real-world')).toEqual(PAGE);
    expect(await answer('/learn/lessons/sets-in-one-pass/real-world.md')).toEqual(
      copyAt('/api/learn/issues.md?lesson=sets-in-one-pass&at=lesson'),
    );
  });

  it('asks nothing for Issues itself, nor for an address of no lesson or course shape', async () => {
    for (const path of ['/learn/issues', '/learn/issues.md', '/learn/lessons/Sets/real-world']) await answer(path);
    expect(realProjects).not.toHaveBeenCalled();
  });
});

describe("a fix's pages", () => {
  const FIX = '/learn/fixes/acme/widgets/57';
  const WALKTHROUGH = `${FIX}/walkthrough`;
  const ANSWERS = `${WALKTHROUGH}/by/octocat`;
  const PR = { nameWithOwner: 'acme/widgets', number: 57 };
  const REMOVED = '/learn/fixes/_removed/acme/widgets/57';

  it('let everyone reach a walkthrough and its answers, asking where the address leads first', async () => {
    for (const path of [WALKTHROUGH, `${WALKTHROUGH}/`, ANSWERS]) expect(await answer(path), path).toEqual(PAGE);
    expect(fix.mock.calls).toEqual([
      [{ pr: PR, login: null }],
      [{ pr: PR, login: null }],
      [{ pr: PR, login: 'octocat' }],
    ]);
    expect(access).not.toHaveBeenCalled();
  });

  it('answer nothing there with the 404, signed in or not', async () => {
    fix.mockResolvedValue({ kind: 'missing' });
    for (const cookie of COOKIES) {
      for (const path of [WALKTHROUGH, ANSWERS]) expect(await answer(path, { cookie }), path).toEqual(NOT_FOUND);
    }
  });

  it('answer a fix whose page was removed with its own page and a 410', async () => {
    fix.mockResolvedValue({ kind: 'removed', path: REMOVED });
    expect(await answer(WALKTHROUGH)).toEqual({ kind: 'gone', path: REMOVED, status: 410 });
  });

  it("send another spelling to the API's for now, with the query", async () => {
    const path = '/learn/fixes/acme/gadgets/57/walkthrough/by/Octocat';
    fix.mockResolvedValue({ kind: 'redirect', path });
    expect(await answer(`${ANSWERS}?from=pr`)).toEqual(moved(307, path));
  });

  it('ask nothing for a POST or a path of another shape', async () => {
    for (const path of [WALKTHROUGH, '/learn/fixes/by-attempt/A_1/answers', FIX]) {
      expect(await answer(path, { method: 'POST' }), path).toEqual(PAGE);
    }
    expect(await answer(`${FIX}/other`)).toEqual(PAGE);
    for (const gate of [fix, attempt, view]) expect(gate).not.toHaveBeenCalled();
  });

  it.each([
    '/learn/fixes/acme/widgets/057/walkthrough',
    '/learn/fixes/acme/widgets/0x1/walkthrough',
    `${WALKTHROUGH}/by/-bad-`,
    '/learn/fixes/by-attempt/a.b/answers',
    '/learn/fixes/acme/widgets/057',
    '/learn/fixes/acme/widgets/x1',
    '/learn/fixes/by-attempt/a/1',
    // The removed fixes' page is shown only by the gate.
    REMOVED,
    '/learn/fixes/_removed',
  ])('answer %s, which names no pull request, login or attempt, with the 404, asking nothing', async (path) => {
    expect(await answer(path)).toEqual(NOT_FOUND);
    for (const gate of [fix, attempt, view]) expect(gate).not.toHaveBeenCalled();
  });

  it("let everyone reach a fix's own page, Learn from it, asking where the address leads first", async () => {
    for (const path of [FIX, `${FIX}/`]) expect(await answer(path), path).toEqual(PAGE);
    expect(view.mock.calls).toEqual([[PR], [PR]]);
    expect(fix).not.toHaveBeenCalled();
  });

  it('answer a fix page with no such view, nothing there and a removed fix before it streams', async () => {
    view.mockResolvedValueOnce({ kind: 'redirect', path: '/contribute/pr/acme/widgets/57' });
    expect(await answer(`${FIX}?from=issues`)).toEqual(moved(307, '/contribute/pr/acme/widgets/57'));
    view.mockResolvedValueOnce({ kind: 'missing' });
    expect(await signedIn(FIX)).toEqual(NOT_FOUND);
    view.mockResolvedValueOnce({ kind: 'removed', path: REMOVED });
    expect(await answer(FIX)).toEqual({ kind: 'gone', path: REMOVED, status: 410 });
  });

  it('send the address by attempt where the API says, without the query, or to the 404', async () => {
    attempt.mockResolvedValue({ kind: 'redirect', path: ANSWERS });
    expect(await answer('/learn/fixes/by-attempt/A_1/answers?utm_source=pr')).toEqual(moved(307, ANSWERS, false));
    expect(attempt).toHaveBeenCalledWith('A_1');
    expect(fix).not.toHaveBeenCalled();
    attempt.mockResolvedValue({ kind: 'missing' });
    expect(await answer('/learn/fixes/by-attempt/A_1/answers')).toEqual(NOT_FOUND);
  });
});
