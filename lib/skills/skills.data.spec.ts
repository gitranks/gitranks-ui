import { print } from 'graphql';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { builtRows, contributorPage, ownerBuildsMine, skillsMine } from './__fixtures__/skills';
import type { SkillsMineFieldsFragment, SkillsPageFieldsFragment } from './graphql/skills.generated';
import type { SkillsMine, SkillsPage } from './skills.types';

const { graphqlDirect, cacheLife, cacheTag } = vi.hoisted(() => ({
  graphqlDirect: vi.fn(),
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ cacheLife, cacheTag }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));

const data = await import('./skills.data');
const documents = await import('./graphql/skills.generated');

/** What the API answers for a page the site keeps: `built` is always there, empty with nothing built. */
const apiPageOf = (page: SkillsPage): SkillsPageFieldsFragment => ({ ...page, built: page.built ?? [] });
const apiMineOf = (mine: SkillsMine): SkillsMineFieldsFragment => ({
  ...mine,
  page: mine.page ? apiPageOf(mine.page) : null,
});

beforeEach(() => {
  graphqlDirect.mockReset();
  cacheLife.mockReset();
  cacheTag.mockReset();
});

describe('the public Skills reads', () => {
  it('read the page signed out, tagged by the login in lower case, kept fifteen minutes', async () => {
    graphqlDirect.mockResolvedValueOnce({ skillsPage: apiPageOf(contributorPage) });
    await expect(data.loadSkillsPage('OctoCat')).resolves.toEqual({ value: contributorPage, failed: false });
    expect(graphqlDirect).toHaveBeenCalledWith(documents.SkillsPageDocument, { login: 'OctoCat' }, { source: 'ssr' });
    expect(cacheTag).toHaveBeenCalledWith('skills:octocat');
    expect(cacheLife).toHaveBeenCalledWith('quarterHour');
  });

  it('say there is no public page as a null value, kept only for minutes', async () => {
    graphqlDirect.mockResolvedValueOnce({ skillsPage: null });
    await expect(data.loadSkillsPage('octocat')).resolves.toEqual({ value: null, failed: false });
    expect(cacheLife).toHaveBeenCalledExactlyOnceWith('minutes');
    cacheLife.mockReset();
    graphqlDirect.mockResolvedValueOnce({ skillsBrief: null });
    await expect(data.loadSkillsBrief('octocat')).resolves.toEqual({ value: null, failed: false });
    expect(cacheLife).toHaveBeenCalledExactlyOnceWith('minutes');
  });

  it('catch a failed read inside, keep it for minutes, and say it failed', async () => {
    for (const read of [
      () => data.loadSkillsPage('octocat'),
      () => data.loadSkillsBrief('octocat'),
      () => data.loadSkillsFixes('octocat', 'c1'),
    ]) {
      cacheLife.mockReset();
      graphqlDirect.mockRejectedValueOnce(new Error('down'));
      await expect(read()).resolves.toEqual({ value: null, failed: true });
      expect(cacheLife).toHaveBeenCalledExactlyOnceWith('minutes');
    }
  });

  it('read the next fixes after a cursor', async () => {
    const fixes = { rows: [], total: 26, next: null };
    graphqlDirect.mockResolvedValueOnce({ skillsFixes: fixes });
    await expect(data.loadSkillsFixes('octocat', 'c6')).resolves.toEqual({ value: fixes, failed: false });
    expect(graphqlDirect).toHaveBeenCalledWith(
      documents.SkillsFixesDocument,
      { login: 'octocat', after: 'c6' },
      { source: 'client' },
    );
  });
});

describe("the sitemap's logins", () => {
  it('reads every page, tagged for hiding a page to expire, kept for hours once it lists any', async () => {
    graphqlDirect
      .mockResolvedValueOnce({ skillsLogins: { logins: ['a', 'b'], next: 'n1' } })
      .mockResolvedValueOnce({ skillsLogins: { logins: ['c'], next: null } });
    await expect(data.loadSkillsLogins()).resolves.toEqual(['a', 'b', 'c']);
    expect(graphqlDirect).toHaveBeenNthCalledWith(
      2,
      documents.SkillsLoginsDocument,
      { after: 'n1' },
      { source: 'ssr' },
    );
    expect(cacheLife).toHaveBeenCalledExactlyOnceWith('hours');
    expect(cacheTag).toHaveBeenCalledWith('skills-logins');
  });

  it('is kept for minutes while empty, and null on a failure', async () => {
    graphqlDirect.mockResolvedValueOnce({ skillsLogins: { logins: [], next: null } });
    await expect(data.loadSkillsLogins()).resolves.toEqual([]);
    expect(cacheLife).toHaveBeenCalledExactlyOnceWith('minutes');
    cacheLife.mockReset();
    graphqlDirect.mockRejectedValueOnce(new Error('down'));
    await expect(data.loadSkillsLogins()).resolves.toBeNull();
    expect(cacheLife).toHaveBeenCalledExactlyOnceWith('minutes');
  });

  it('stops after its most pages', async () => {
    graphqlDirect.mockResolvedValue({ skillsLogins: { logins: ['a'], next: 'more' } });
    await expect(data.loadSkillsLogins()).resolves.toHaveLength(data.SKILLS_LOGIN_PAGES);
    expect(graphqlDirect).toHaveBeenCalledTimes(data.SKILLS_LOGIN_PAGES);
  });
});

describe("the owner's reads and writes", () => {
  it('read the view as the person, never kept: undefined when it fails', async () => {
    graphqlDirect.mockResolvedValueOnce({ skillsMine: apiMineOf(skillsMine.publicLearner) });
    await expect(data.loadSkillsMine('octocat')).resolves.toEqual(skillsMine.publicLearner);
    expect(graphqlDirect).toHaveBeenCalledWith(
      documents.SkillsMineDocument,
      {},
      { source: 'client', githubLogin: 'octocat' },
    );
    graphqlDirect.mockResolvedValueOnce({ skillsMine: null });
    await expect(data.loadSkillsMine('octocat')).resolves.toBeNull();
    graphqlDirect.mockRejectedValueOnce(new Error('down'));
    await expect(data.loadSkillsMine('octocat')).resolves.toBeUndefined();
    expect(cacheLife).not.toHaveBeenCalled();
  });

  it("read the tab's mark, null on a failure", async () => {
    graphqlDirect.mockResolvedValueOnce({ skillsMine: { state: 'NEW', tabNew: true } });
    await expect(data.loadSkillsTab('octocat')).resolves.toEqual({ state: 'NEW', tabNew: true });
    graphqlDirect.mockRejectedValueOnce(new Error('down'));
    await expect(data.loadSkillsTab('octocat')).resolves.toBeNull();
  });

  it('mark the tab seen, false on a failure', async () => {
    graphqlDirect.mockResolvedValueOnce({ markSkillsSeen: true });
    await expect(data.markSkillsSeen('octocat')).resolves.toBe(true);
    graphqlDirect.mockRejectedValueOnce(new Error('down'));
    await expect(data.markSkillsSeen('octocat')).resolves.toBe(false);
  });

  it('hide or show the page, throwing on a failure for the action to say so', async () => {
    graphqlDirect.mockResolvedValueOnce({ setSkillsHidden: apiMineOf(skillsMine.hiddenLearner) });
    await expect(data.setSkillsHidden('octocat', true)).resolves.toEqual(skillsMine.hiddenLearner);
    expect(graphqlDirect).toHaveBeenCalledWith(
      documents.SetSkillsHiddenDocument,
      { hidden: true },
      { source: 'client', githubLogin: 'octocat' },
    );
    graphqlDirect.mockRejectedValueOnce(new Error('down'));
    await expect(data.setSkillsHidden('octocat', false)).rejects.toThrow('down');
  });
});

describe("Build's fields", () => {
  it("are asked: the Built rows on the page, and the owner's usesBuild", () => {
    const page = print(documents.SkillsPageDocument);
    for (const field of ['built', 'thing', 'partsOf', 'builtAt', 'gold', 'answeredAll']) expect(page).toContain(field);
    expect(print(documents.SkillsMineDocument)).toContain('usesBuild');
    expect(print(documents.SetSkillsHiddenDocument)).toContain('usesBuild');
  });

  it('pass through: the owner reads their built projects', async () => {
    graphqlDirect.mockResolvedValueOnce({ skillsMine: apiMineOf(ownerBuildsMine) });
    const mine = await data.loadSkillsMine('octocat');
    expect(mine?.page?.built).toEqual([builtRows[0]]);
    expect(mine?.usesBuild).toBe(true);
  });

  it('leave no Built key on a page with nothing built', async () => {
    graphqlDirect.mockResolvedValue({ skillsPage: apiPageOf(contributorPage) });
    const { value } = await data.loadSkillsPage('octocat');
    expect(value).toEqual(contributorPage);
    expect(value).not.toHaveProperty('built');
    const mine = apiMineOf(skillsMine.publicLearner);
    graphqlDirect.mockResolvedValue({ skillsMine: mine, setSkillsHidden: mine });
    expect((await data.loadSkillsMine('octocat'))?.page).not.toHaveProperty('built');
    expect((await data.setSkillsHidden('octocat', true))?.page).not.toHaveProperty('built');
  });

  it('are asked once: a refused read is a failed one', async () => {
    const refused = JSON.stringify([{ message: 'Cannot query field "built" on type "SkillsPage".' }]);
    graphqlDirect.mockRejectedValue(new Error(refused));
    await expect(data.loadSkillsPage('octocat')).resolves.toEqual({ value: null, failed: true });
    expect(graphqlDirect).toHaveBeenCalledTimes(1);
  });
});
