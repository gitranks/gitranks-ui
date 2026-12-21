import { beforeEach, describe, expect, it, vi } from 'vitest';

import { workspaceSection } from './proxy-rules';
import { answersOf, NOT_FOUND, PAGE, SESSION } from '@/__fixtures__/proxy-answers';

const { access } = vi.hoisted(() => ({ access: vi.fn(async (_req: unknown) => 'hidden') }));
vi.mock('./preview-gate', () => ({ requestWorkspaceAccess: access }));

const answer = answersOf(workspaceSection);
const signedIn = (path: string) => answer(path, { cookie: SESSION });
const to = (path: string) => ({ kind: 'moved', path, status: 307, keepSearch: false });
const SIGN_IN = { kind: 'show', path: '/my/pull-requests', cache: 'no-store' };

beforeEach(() => {
  access.mockReset();
  access.mockResolvedValue('hidden');
});

describe("the workspace's pages under /my", () => {
  const PAGES = ['/my/pull-requests', '/my/agent', '/my/agent/connect', '/my/settings/work', '/MY//Settings'];

  it('let a visitor without a session through to the sign-in, asked about nothing', async () => {
    for (const path of PAGES) expect(await answer(path), path).toEqual(PAGE);
    expect(access).not.toHaveBeenCalled();
  });

  it.each([
    '/my/pull-requests/by-attempt/A_1',
    '/my/pull-requests/by-attempt/A_1?session=next&resume=n0nce',
    '/MY//pull-requests/by-attempt/A_1/',
  ])('show a visitor the sign-in on the address by attempt %s itself, so it comes back there', async (path) => {
    expect(await answer(path)).toEqual(SIGN_IN);
    expect(access).not.toHaveBeenCalled();
  });

  it('show it there to a session the server cannot read too, and let a signed-in one on', async () => {
    access.mockResolvedValue('signed-out');
    expect(await signedIn('/my/pull-requests/by-attempt/A_1')).toEqual(SIGN_IN);
    access.mockResolvedValue('allowed');
    expect(await signedIn('/my/pull-requests/by-attempt/A_1')).toEqual(PAGE);
  });

  it("let a session the server cannot read through to the sign-in, as a visitor's", async () => {
    access.mockResolvedValue('signed-out');
    expect(await signedIn('/my/settings')).toEqual(PAGE);
  });

  it('answer a signed-in account the workspace is hidden from with the 404', async () => {
    for (const path of PAGES) expect(await signedIn(path), path).toEqual(NOT_FOUND);
  });

  it("send a company-managed account to Contribute's home, which says why", async () => {
    access.mockResolvedValue('managed');
    for (const path of ['/my/agent', '/my/settings', '/my/pull-requests']) {
      expect(await signedIn(path), path).toEqual(to('/contribute'));
    }
  });

  it.each([
    ['/my/agent/connect', '/contribute/start/agent/own'],
    ['/my/agent/connect?proof=A_1', '/contribute/start/agent/own?proof=A_1'],
    ['/my/agent/key', '/contribute/start/agent/key'],
    ['/my/settings', '/contribute'],
    ['/my/pull-requests', '/contribute'],
    // An issue's page, and the press made before the sign-in, are carried through a new account's setting-up.
    ['/my/issues/q7k2m9xa?from=learn&look=1&other=x', '/contribute?issue=q7k2m9xa&from=learn&look=1'],
  ])('send an account being set up from %s to %s', async (path, home) => {
    access.mockResolvedValue('setting-up');
    expect(await signedIn(path)).toEqual(to(home));
  });

  it('let in a signed-in user the API lets in', async () => {
    access.mockResolvedValue('allowed');
    expect(await signedIn('/my/agent')).toEqual(PAGE);
  });

  it("ask nothing for a page's own actions (a POST), nor for a path that only starts with my", async () => {
    expect(await answer('/my/settings', { method: 'POST', cookie: SESSION })).toEqual(PAGE);
    expect(await answer('/myself')).toEqual(PAGE);
    expect(access).not.toHaveBeenCalled();
  });
});

describe("a fair-use message's answer page", () => {
  const PAGES = ['/contribute/answer/583231-outsidePr-1-1', '/Contribute//answer/a%2Fb%3D-viewing-2-7'];

  it('lets a visitor without a session through to the sign-in, before the launch too', async () => {
    for (const path of PAGES) expect(await answer(path), path).toEqual(PAGE);
    expect(access).not.toHaveBeenCalled();
  });

  it("lets a session the server cannot read through to the sign-in, as a visitor's", async () => {
    access.mockResolvedValue('signed-out');
    expect(await signedIn(PAGES[0])).toEqual(PAGE);
  });

  it('answers a signed-in account Contribute is hidden from with the 404; lets one it is open to on', async () => {
    expect(await signedIn(PAGES[0])).toEqual(NOT_FOUND);
    access.mockResolvedValue('allowed');
    expect(await signedIn(PAGES[0])).toEqual(PAGE);
  });
});
