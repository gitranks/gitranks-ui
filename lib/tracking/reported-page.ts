/*
 * The page a visit report names. Only a page listed here is named whole, and never with its query: `*` stands for one
 * public name in the address (a login, a repository, a country, a lesson), `#` for an issue's or a pull request's
 * number, `**` for a package's name, of one part or more. A new page is named by its group until it is added.
 */
const NAMED_PAGES = [
  '/',
  // A developer, an organization, a repository, a package
  ...['', '/country', '/languages', '/languages/country', '/privacy', '/ranks', '/ranks/country', '/repositories'].map(
    (tab) => `/profile/*${tab}`,
  ),
  '/profile/*/skills',
  '/profile/*/shared/*/*',
  '/org/*',
  ...['', '/contributors', '/overview', '/used-by'].map((tab) => `/repo/*/*${tab}`),
  '/package/*/**',
  // Rankings
  '/by/*/*',
  '/countries/*/*',
  '/country/*/*/*',
  '/language/*/*/*',
  '/languages/*/*/*',
  '/orgs',
  '/orgs/*',
  '/packages',
  '/packages/*',
  '/packages/*/*/*',
  '/repos',
  '/repos/*',
  '/repos/language/*/*',
  '/repos/languages',
  '/repos/no-language/*',
  // What we publish. A post's id names the post alone.
  '/findings',
  '/findings/*',
  '/findings/monthly/*',
  '/insights',
  '/insights/*',
  '/unsung-heroes',
  '/unsung-heroes/apply',
  '/methodology',
  '/methodology/packages',
  // Badges
  '/badge',
  '/badge/gallery',
  '/badge/builder',
  // Learn
  '/learn',
  ...['about', 'courses', 'issues', 'progress', 'review', 'setup'].map((page) => `/learn/${page}`),
  '/learn/check/*',
  '/learn/courses/*',
  '/learn/courses/*/real-world',
  '/learn/lessons/*',
  '/learn/lessons/*/real-world',
  '/learn/orgs/*',
  '/learn/repos/*/*',
  '/learn/fixes/*/*/#',
  '/learn/fixes/*/*/#/walkthrough',
  '/learn/fixes/*/*/#/walkthrough/by/*',
  // Build
  '/build',
  ...['about', 'mine', 'projects', 'start'].map((page) => `/build/${page}`),
  '/build/*',
  '/build/*/*',
  '/build/*/test/gold',
  // Interviews
  '/interviews',
  '/interviews/about',
  '/interviews/mine',
  '/interviews/*',
  '/interviews/*/*',
  '/interviews/*/*/next',
  // Contribute
  '/contribute',
  ...['about', 'authorize', 'continue', 'faq', 'ledger', 'maintainers', 'maintainers/report', 'mcp'].map(
    (page) => `/contribute/${page}`,
  ),
  '/contribute/start',
  '/contribute/start/agent',
  '/contribute/start/agent/key',
  '/contribute/start/agent/own',
  '/contribute/start/issue',
  '/contribute/pr/*/*/#',
  // The rest
  '/following',
  '/follow/unfollow',
  '/newsletter',
  '/hero-link/opt-out',
  '/hero-link/preview',
  '/data-removed',
  '/privacy',
  '/terms',
  '/wa/privacy',
].map((page) => page.split('/').filter(Boolean));

/** Pages of one person's own work: an address there can hold an id, and is named by these alone. */
const GROUPS = [
  '/contribute/answer',
  '/my/agent',
  '/my/issues',
  '/my/pull-requests',
  '/my/settings',
  '/my/start',
  '/my',
  '/admin',
];

/** Where an agent's own sign-in asks the person to allow it: a step on the way, opened by the agent, not a visit. */
export const AGENT_SIGN_IN_PAGE = '/contribute/authorize';

/** Far over any name we hold a page for. */
const MAX_NAME = 214;

const isPage = (page: readonly string[], parts: readonly string[]) => {
  const open = page.at(-1) === '**';
  if (open ? parts.length < page.length : parts.length !== page.length) return false;
  return page.every((name, index) => {
    if (name === '#') return /^\d+$/.test(parts[index]);
    return name.startsWith('*') || name === parts[index];
  });
};

/**
 * What a report may say of the page at `pathname`: its path when it is one of the pages above, else its group's. None
 * for an address in no group of ours.
 */
export function reportedPathOf(pathname: string): string | undefined {
  const parts = pathname.split('/').filter(Boolean);
  const path = `/${parts.join('/')}`;
  if (parts.every((part) => part.length <= MAX_NAME) && NAMED_PAGES.some((page) => isPage(page, parts))) return path;
  const group = GROUPS.find((name) => path === name || path.startsWith(`${name}/`));
  return (
    group ?? (NAMED_PAGES.some(([first]) => first !== undefined && first === parts[0]) ? `/${parts[0]}` : undefined)
  );
}
