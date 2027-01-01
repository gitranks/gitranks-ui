import { globSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { AGENT_SIGN_IN_PAGE, reportedPathOf } from './reported-page';
import { AUTHORIZE_PATH } from '@/lib/workspace/paths';

/** The pages this site has, a public name or a number put in place of each part of the address that varies. */
const pages = globSync('app/**/page.tsx')
  .map((file) => file.replaceAll('\\', '/').split('/').slice(1, -1))
  .filter((parts) => !parts.some((part) => part.startsWith('@') || part.startsWith('%5F')))
  .map((parts) => {
    const shown = parts.filter((part) => !part.startsWith('(') && !part.startsWith('[[...'));
    return `/${shown.map((part) => part.replace(/^\[number\]$/, '7').replace(/^\[.+\]$/, 'x1')).join('/')}`;
  });

const PERSONAL = /^\/(?:my|admin|contribute\/answer)(?:\/|$)/;
/** A draft, whose address is its only lock, and the views the proxy alone shows: no visitor's address is one of theirs. */
const FINDINGS_INNER = /^\/findings\/(?:draft|gone|list|self|wait)(?:\/|$)/;

describe('the page a report names', () => {
  it('is every page of the site with its whole path, but those of one person', () => {
    expect(pages.length).toBeGreaterThan(90);
    for (const page of pages.filter((path) => !PERSONAL.test(path) && !FINDINGS_INNER.test(path)))
      expect(reportedPathOf(page), page).toBe(page);
  });

  it('is the group alone for a page of one person', () => {
    const personal = pages.filter((path) => PERSONAL.test(path));
    expect(personal.length).toBeGreaterThan(10);
    for (const page of personal) expect(reportedPathOf(page), page).not.toContain('x1');
  });

  it('never holds the key of a draft or of a view of the findings', () => {
    const inner = pages.filter((path) => FINDINGS_INNER.test(path));
    expect(inner.length).toBe(5);
    for (const page of inner) expect(reportedPathOf(page), page).not.toContain('x1');
  });

  it.each([
    ['the home page', '/', '/'],
    ['a developer', '/profile/octocat/ranks/country/', '/profile/octocat/ranks/country'],
    ['an organization', '/org/nebula', '/org/nebula'],
    ['a repository', '/repo/a/b.js/used-by', '/repo/a/b.js/used-by'],
    ['a package of one part', '/package/npm/react', '/package/npm/react'],
    ['a package of more', '/package/go/github.com/a/b/v2', '/package/go/github.com/a/b/v2'],
    ['a ranking', '/country/poland/stars/2', '/country/poland/stars/2'],
    ['a post', '/insights/0123456789abcdef01234567', '/insights/0123456789abcdef01234567'],
    ['a finding', '/findings/react-rising', '/findings/react-rising'],
    ["a month's report", '/findings/monthly/2026-11', '/findings/monthly/2026-11'],
    ['a draft', '/findings/draft/0123456789abcdef0123456789abcdef', '/findings'],
    ['a badge page', '/badge/builder/octocat', '/badge'],
    ['a lesson', '/learn/lessons/a-lesson', '/learn/lessons/a-lesson'],
    ['a fix', '/learn/fixes/a/b/12/walkthrough', '/learn/fixes/a/b/12/walkthrough'],
    ['a fix by the id of its attempt', '/learn/fixes/by-attempt/0123abcd/answers', '/learn'],
    ['a project', '/build/a-project/a-step', '/build/a-project/a-step'],
    ['an interview plan', '/interviews/a-company/a-plan', '/interviews/a-company/a-plan'],
    ['a pull request', '/contribute/pr/a/b/12', '/contribute/pr/a/b/12'],
    ["an agent's sign-in", '/contribute/authorize', '/contribute/authorize'],
    ['its request in the path', '/contribute/authorize/0123abcd', '/contribute'],
    ['an answer to a notice', '/contribute/answer/0123abcd', '/contribute/answer'],
    ['an issue of mine', '/my/issues/0123abcd', '/my/issues'],
    ['a run of mine', '/my/pull-requests/a/b/12/runs/0123abcd', '/my/pull-requests'],
    ['a start of mine', '/my/start/a/b/12', '/my/start'],
    ['a new page of mine', '/my/keys/0123abcd', '/my'],
    ['the team', '/admin/unsung-hero', '/admin'],
    ['a new page of a group', '/learn/0123abcd', '/learn'],
    ['a name longer than any', `/profile/${'x'.repeat(300)}`, '/profile'],
  ])('%s: %s', (_page, pathname, reported) => expect(reportedPathOf(pathname)).toBe(reported));

  it.each(['/0123abcd', '/l/0123abcd', '/api/x', 'https://gitranks.com/orgs'])('is none for %s', (pathname) =>
    expect(reportedPathOf(pathname)).toBeUndefined(),
  );

  it("knows the page of an agent's sign-in", () => expect(AGENT_SIGN_IN_PAGE).toBe(AUTHORIZE_PATH));
});
