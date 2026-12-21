import { beforeEach, describe, expect, it, vi } from 'vitest';

const { graphqlDirect, sessionTokenOf } = vi.hoisted(() => ({ graphqlDirect: vi.fn(), sessionTokenOf: vi.fn() }));
vi.mock('@/lib/graphql/graphql-direct', () => ({ graphqlDirect }));
vi.mock('@/lib/auth/session-token', () => ({ sessionTokenOf }));

const {
  contributeOpen,
  contributePreviewAllowed,
  requestContributeAccess,
  requestWorkspaceAccess,
  requestMaySeeContribute,
  resetContributeOpen,
} = await import('./preview-gate');
const {
  isAuthorizePath,
  isContributeFlowPath,
  isContributePath,
  isLandingPath,
  isMaintainersPath,
  isOpenAtLaunchPath,
  isTablessPath,
  settingUpHomeOf,
} = await import('./path-matchers');

const req = { headers: new Headers({ cookie: 'authjs.session-token=t' }) };

describe('the Contribute preview gate', () => {
  beforeEach(() => {
    graphqlDirect.mockReset();
    sessionTokenOf.mockReset();
    resetContributeOpen();
  });

  it('takes the landing alone as the landing, in the spellings the router reads as it', () => {
    for (const path of ['/contribute', '/contribute/', '/%63ontribute', '//CONTRIBUTE']) {
      expect(isLandingPath(path), path).toBe(true);
    }
    for (const path of ['/contribute/issues', '/contribute%2Fsettings', '/contribute/maintainers', '/contribute%']) {
      expect(isLandingPath(path), path).toBe(false);
    }
  });

  it('is open once the API says it is launched, asked once a minute and one ask at a time', async () => {
    graphqlDirect.mockResolvedValue({ contributeOpen: true });
    expect(await Promise.all([contributeOpen(0), contributeOpen(0)])).toEqual([true, true]);
    expect(graphqlDirect).toHaveBeenCalledOnce();
    expect(graphqlDirect.mock.calls[0][2]).toEqual({ source: 'ssr' });
    expect(await contributeOpen(59_999)).toBe(true);
    expect(graphqlDirect).toHaveBeenCalledOnce();

    graphqlDirect.mockResolvedValue({ contributeOpen: false });
    expect(await contributeOpen(60_000)).toBe(false);
  });

  it('is closed while the API never answered, and keeps its last answer through a failure', async () => {
    graphqlDirect.mockRejectedValue(new Error('Cannot query field "contributeOpen"'));
    expect(await contributeOpen(0)).toBe(false);

    graphqlDirect.mockResolvedValueOnce({ contributeOpen: true });
    expect(await contributeOpen(10_000)).toBe(true);
    // A failed ask a minute later keeps it open, and tries again 10 seconds on.
    expect(await contributeOpen(70_000)).toBe(true);
    expect(await contributeOpen(79_999)).toBe(true);
    expect(graphqlDirect).toHaveBeenCalledTimes(3);
    graphqlDirect.mockResolvedValueOnce({ contributeOpen: false });
    expect(await contributeOpen(80_000)).toBe(false);
  });

  it('covers /contribute and everything under it, nothing else', () => {
    expect(isContributePath('/contribute')).toBe(true);
    expect(isContributePath('/contribute/settings')).toBe(true);
    expect(isContributePath('/contributors')).toBe(false);
    expect(isContributePath('/profile/contribute')).toBe(false);
  });

  it('leaves out the page for maintainers alone, in the spellings the router reads as it', () => {
    expect(isMaintainersPath('/contribute/maintainers')).toBe(true);
    expect(isMaintainersPath('/contribute/maintainers/')).toBe(true);
    expect(isMaintainersPath('/contribute/%6daintainers')).toBe(true);
    expect(isMaintainersPath('/contribute/maintainers/x')).toBe(false);
    expect(isMaintainersPath('/contribute/maintainers%2F..%2Fsettings')).toBe(false);
    expect(isMaintainersPath('/contribute/maintainers\\..\\settings')).toBe(false);
    expect(isMaintainersPath('/contribute/maintainers%')).toBe(false);
    expect(isMaintainersPath('/contribute')).toBe(false);
    expect(isMaintainersPath('/maintainers')).toBe(false);
    expect(isMaintainersPath('/contribute/maintainers/report')).toBe(true);
    expect(isMaintainersPath('/contribute/maintainers/report/')).toBe(true);
    expect(isMaintainersPath('/contribute/Maintainers/%72eport')).toBe(true);
    expect(isMaintainersPath('/contribute/maintainers/report/x')).toBe(false);
    expect(isMaintainersPath('/contribute/maintainers/reports')).toBe(false);
    expect(isMaintainersPath('/contribute/maintainers/report%2F..%2F..%2Fme')).toBe(false);
    expect(isMaintainersPath('/contribute/report')).toBe(false);
    expect(isMaintainersPath('/contribute/mcp')).toBe(false);
  });

  it('opens the landing, the MCP docs and the questions at the launch, and draws no tabs on the pages for anyone', () => {
    expect(isOpenAtLaunchPath('/contribute')).toBe(true);
    expect(isOpenAtLaunchPath('/contribute/mcp')).toBe(true);
    expect(isOpenAtLaunchPath('/contribute/about')).toBe(true);
    expect(isOpenAtLaunchPath('/contribute/about/x')).toBe(false);
    expect(isTablessPath('/contribute/about')).toBe(true);
    expect(isOpenAtLaunchPath('/Contribute/FAQ/')).toBe(true);
    expect(isOpenAtLaunchPath('/contribute/%6dcp')).toBe(true);
    expect(isOpenAtLaunchPath('/contribute/mcp/tokens')).toBe(false);
    expect(isOpenAtLaunchPath('/contribute/faqs')).toBe(false);
    expect(isOpenAtLaunchPath('/contribute/maintainers')).toBe(false);
    expect(isOpenAtLaunchPath('/contribute/settings')).toBe(false);
    expect(isOpenAtLaunchPath('/contribute/mcp%')).toBe(false);
    expect(isTablessPath('/contribute/maintainers')).toBe(true);
    expect(isTablessPath('/contribute/faq')).toBe(true);
    expect(isTablessPath('/contribute/maintainers/report')).toBe(true);
    expect(isTablessPath('/contribute/maintainers/x')).toBe(false);
    expect(isTablessPath('/contribute/authorize')).toBe(true);
    expect(isTablessPath('/contribute')).toBe(false);
  });

  it('opens the steps of Contribute’s flow at the launch, in any spelling, and nothing that only starts like them', () => {
    for (const path of [
      '/contribute/start',
      '/contribute/start/',
      '/contribute/start/agent',
      '/contribute/start/agent/own',
      '/contribute/start/agent/key',
      '/contribute/start/issue',
      '/Contribute/Start',
      '/contribute//start/agent',
      '/contribute/%73tart',
    ]) {
      expect(isContributeFlowPath(path), path).toBe(true);
      expect(isOpenAtLaunchPath(path), path).toBe(true);
      expect(isTablessPath(path), path).toBe(true);
    }
    for (const path of ['/contribute', '/contribute/started', '/contribute/starts/agent', '/learn/start', '/start']) {
      expect(isContributeFlowPath(path), path).toBe(false);
    }
    expect(isContributeFlowPath('/contribute/start%')).toBe(false);
    // Learn's flow is not Contribute's: it is not opened by the launch.
    for (const path of ['/learn/start', '/learn/start/issues', '/learn/start/acme/widgets/42']) {
      expect(isOpenAtLaunchPath(path), path).toBe(false);
    }
  });

  it("takes the agent sign-in's consent page alone as it, in the spellings the router reads as it", () => {
    for (const path of [
      '/contribute/authorize',
      '/contribute/authorize/',
      '/Contribute//Authorize',
      '/contribute/%61uthorize',
    ]) {
      expect(isAuthorizePath(path), path).toBe(true);
    }
    for (const path of [
      '/contribute/authorize/x',
      '/contribute/authorize%2F..%2Fsettings',
      '/contribute',
      '/contribute/%E0%A4%A',
    ]) {
      expect(isAuthorizePath(path), path).toBe(false);
    }
  });

  it('matches the decoded path, so an encoded spelling cannot get past it', () => {
    expect(isContributePath('/%63ontribute')).toBe(true);
    expect(isContributePath('/contribute%2Fsettings')).toBe(true);
    expect(isContributePath('/%2Fcontribute')).toBe(true);
    expect(isContributePath('//contribute/issues')).toBe(true);
    expect(isContributePath('/CONTRIBUTE')).toBe(true);
    expect(isContributePath('/contribute%')).toBe(true);
    expect(isContributePath('/%63ontributors')).toBe(false);
  });

  it('lets in only the logins the API lets in, asking as that login', async () => {
    sessionTokenOf.mockResolvedValue({ githubLogin: 'octocat' });
    graphqlDirect.mockResolvedValue({ contribute: { previewAllowed: true } });

    expect(await requestMaySeeContribute(req)).toBe(true);
    expect(graphqlDirect.mock.calls[0][2]).toEqual({ source: 'ssr', githubLogin: 'octocat' });

    graphqlDirect.mockResolvedValue({ contribute: null });
    expect(await requestMaySeeContribute(req)).toBe(false);
    graphqlDirect.mockResolvedValue({ contribute: { previewAllowed: false } });
    expect(await requestMaySeeContribute(req)).toBe(false);
  });

  it('keeps out a visitor without a session, a session that needs a new sign-in, and any failure', async () => {
    sessionTokenOf.mockResolvedValue(null);
    expect(await requestMaySeeContribute(req)).toBe(false);
    sessionTokenOf.mockResolvedValue({ githubLogin: 'octocat', error: 'RefreshTokenError' });
    expect(await requestMaySeeContribute(req)).toBe(false);
    expect(graphqlDirect).not.toHaveBeenCalled();

    graphqlDirect.mockRejectedValue(new Error('GraphQL error! 502'));
    expect(await contributePreviewAllowed('octocat')).toBe(false);
  });

  it("says when a new account's GitRanks account is being set up, and lets it in once it is ready", async () => {
    sessionTokenOf.mockResolvedValue({ githubLogin: 'newbie' });
    graphqlDirect.mockResolvedValue({ contribute: null, contributeSetup: true });
    expect(await requestContributeAccess(req)).toBe('setting-up');
    expect(await requestMaySeeContribute(req)).toBe(false);

    graphqlDirect.mockResolvedValue({ contribute: null, contributeSetup: false });
    expect(await requestContributeAccess(req)).toBe('hidden');
    graphqlDirect.mockResolvedValue({
      contribute: null,
      contributeSetup: false,
      contributeSetupState: 'MANAGED_ACCOUNT',
    });
    expect(await requestContributeAccess(req)).toBe('managed');
    expect(await requestMaySeeContribute(req)).toBe(false);
    graphqlDirect.mockResolvedValue({ contribute: { previewAllowed: true }, contributeSetup: false });
    expect(await requestContributeAccess(req)).toBe('allowed');
    graphqlDirect.mockRejectedValue(new Error('GraphQL error! 502'));
    expect(await requestContributeAccess(req)).toBe('hidden');
  });

  it("reads the workspace's viewer: signed out without a session it can read, else Contribute's access", async () => {
    sessionTokenOf.mockResolvedValue(null);
    expect(await requestWorkspaceAccess(req)).toBe('signed-out');
    sessionTokenOf.mockResolvedValue({ githubLogin: 'octocat', error: 'RefreshTokenError' });
    expect(await requestWorkspaceAccess(req)).toBe('signed-out');
    expect(graphqlDirect).not.toHaveBeenCalled();

    sessionTokenOf.mockResolvedValue({ githubLogin: 'octocat' });
    graphqlDirect.mockResolvedValue({ contribute: { previewAllowed: true }, contributeSetup: false });
    expect(await requestWorkspaceAccess(req)).toBe('allowed');
    graphqlDirect.mockResolvedValue({ contribute: null, contributeSetup: true });
    expect(await requestWorkspaceAccess(req)).toBe('setting-up');
    graphqlDirect.mockRejectedValue(new Error('GraphQL error! 502'));
    expect(await requestWorkspaceAccess(req)).toBe('hidden');
  });

  it('sends an account being set up to the step of the way of contributing it picked, else home', () => {
    const at = (path: string) => {
      const url = new URL(`https://gitranks.com${path}`);
      return settingUpHomeOf({ pathname: url.pathname, search: url.search });
    };
    expect(at('/my/agent/connect')).toBe('/contribute/start/agent/own');
    expect(at('/my/agent/key')).toBe('/contribute/start/agent/key');
    expect(at('/my/agent/key/')).toBe('/contribute/start/agent/key');
    expect(at('/my/settings')).toBe('/contribute');
    expect(at('/contribute/issues?x=1')).toBe('/contribute');
  });
});
