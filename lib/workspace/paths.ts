import type { Route } from 'next';

import type { ContributeSetListMode } from '@/types/generated/graphql';

/**
 * The pages of the signed-in workspace, Contribute's and Learn's: the front tab `/contribute`, Learn's home `/learn`
 * (reached by the door at the bar's right edge), then everything under `/my`. Links to them are built from here, so a
 * page that moves changes this table and not its links.
 */
export const WORKSPACE_PATHS = {
  contribute: '/contribute' as Route,
  /** Learn home, which the door into Learn at the workspace bar's right edge opens. */
  learnHome: '/learn' as Route,
  /** The user's pull requests, both sides. */
  pullRequests: '/my/pull-requests' as Route,
  /** The agents that work for the user: their own, and the hosted one on their Claude key. */
  agent: '/my/agent' as Route,
  agentConnect: '/my/agent/connect' as Route,
  agentKey: '/my/agent/key' as Route,
  agentModel: '/my/agent/model' as Route,
  agentBudget: '/my/agent/budget' as Route,
  /** How much the hosted agent does by itself: its level, with Autopilot. */
  agentLevel: '/my/agent/level' as Route,
  agentRuns: '/my/agent/runs' as Route,
  settings: '/my/settings' as Route,
  /** GitHub's permission to open pull requests, for every account. */
  settingsGithub: '/my/settings/github' as Route,
  /** The limits on pull requests and attempts, for the hosted agent and a plugin before version 1.0. */
  settingsPullRequests: '/my/settings/pull-requests' as Route,
  settingsWork: '/my/settings/work' as Route,
} as const;

/**
 * The rows other pages link to by what they are, wherever their page is now: the limit on open pull requests, attempts
 * at a time, the filters of what the user works on, the Claude key, the budget.
 */
export const WORKSPACE_ANCHORS = {
  limitRow: `${WORKSPACE_PATHS.settingsPullRequests}#open` as Route,
  attemptsRow: `${WORKSPACE_PATHS.settingsPullRequests}#attempts` as Route,
  work: `${WORKSPACE_PATHS.settingsWork}#work` as Route,
  agentKey: WORKSPACE_PATHS.agentKey,
  agentBudget: WORKSPACE_PATHS.agentBudget,
} as const;

/** GitHub's permission to open pull requests: its own Settings page, for every account. */
export const GITHUB_ACCESS_PATH = WORKSPACE_PATHS.settingsGithub;

/** Where a Claude key is connected over the one there is: the key's page shows the key itself otherwise. */
export const KEY_REPLACE_PATH = `${WORKSPACE_PATHS.agentKey}?replace=1` as Route;

/**
 * The parameter the key's page is reached with right after a new key is saved over the old one. It lives here, not in
 * the client line that shows it: a server page importing a value from a `'use client'` file gets a client reference,
 * not the string.
 */
export const KEY_SAVED_PARAM = 'saved';

/** Where a new key connected over the old one lands: the key's page, saying it is saved. */
export const KEY_SAVED_PATH = `${WORKSPACE_PATHS.agentKey}?${KEY_SAVED_PARAM}=1` as Route;

/** The page for maintainers: open to every visitor, outside the preview. */
export const MAINTAINERS_PATH = '/contribute/maintainers';

/** Where a maintainer reports one of our PRs, or says it helped: open to every visitor too. */
export const MAINTAINERS_REPORT_PATH = '/contribute/maintainers/report';

/** The paths the maintainers page's own sign-in may return to. */
export const MAINTAINER_RETURN_PATHS: readonly string[] = [MAINTAINERS_PATH, MAINTAINERS_REPORT_PATH];

/**
 * Where an agent's sign-in to the MCP server asks the user to allow it (`?request=<id>`). Open to every visitor, like
 * the page for maintainers: signed out it offers the sign-in, and off the preview it says Contribute is not open yet.
 */
export const AUTHORIZE_PATH = '/contribute/authorize';

/** The Contribute ledger (ledger design 2026-11-03): its own switch, not the preview's. */
export const LEDGER_PATH: Route = '/contribute/ledger';

/** Contribute's documentation: the plugin per tool, what to say, what is sent, the known limits, the server by hand. */
export const MCP_DOCS_PATH = '/contribute/mcp' as Route;

/** The questions people ask before they start. Everyone's once launched. */
export const FAQ_PATH = '/contribute/faq' as Route;

/**
 * For a person whose client has no terminal (ChatGPT, claude.ai in the browser): what fixing an issue needs, how to add
 * GitRanks to Claude Code or Codex, and the prompt to go on with. Everyone's once launched; agents link it.
 */
export const CONTINUE_PATH = '/contribute/continue' as Route;

/** How Contribute works: the landing for anyone, members too (a member's `/contribute` is the Contribute tab). */
export const ABOUT_PATH = '/contribute/about' as Route;

/** Contribute's section of the Terms of service. */
export const CONTRIBUTE_TERMS_PATH = '/terms#contribute' as Route;

/**
 * The steps of the flow that starts Contribute, Contribute's onboarding: its landing's one button leads into it, and
 * each step's page checks who opens it.
 */
export const GETTING_IN_PATHS = {
  /** Contribute's first step: how Contribute works, and who does the work, your own agent or a Claude key. */
  contributeStart: '/contribute/start' as Route,
  /** The first step again, at the address older links and tabs hold. */
  contributeAgent: '/contribute/start/agent' as Route,
  contributeAgentOwn: '/contribute/start/agent/own' as Route,
  contributeAgentKey: '/contribute/start/agent/key' as Route,
  /** Contribute's second step: your first issue. */
  contributeIssue: '/contribute/start/issue' as Route,
} as const;

/** The page for AI agents, in markdown: a route handler, so links to it are plain anchors, never the router's. */
export const AGENTS_DOC_PATH = '/contribute/agents.md';
/** Contribute's landing in Markdown, for agents: a route handler, like the page for AI agents. */
export const CONTRIBUTE_LANDING_MARKDOWN_PATH = '/contribute.md';
/** Where a person goes to connect their own agent: the own-agent step of Contribute's flow. */
export const START_AGENT_PATH = GETTING_IN_PATHS.contributeAgentOwn;

/** Settings, a summary of every setting, and the pages each one is changed on. */
export const SETTINGS_PATHS = {
  summary: WORKSPACE_PATHS.settings,
  github: WORKSPACE_PATHS.settingsGithub,
  pullRequests: WORKSPACE_PATHS.settingsPullRequests,
  work: WORKSPACE_PATHS.settingsWork,
  budget: WORKSPACE_PATHS.agentBudget,
  agent: WORKSPACE_PATHS.agentModel,
  keys: WORKSPACE_PATHS.agentKey,
  ownAgent: WORKSPACE_PATHS.agent,
};

/**
 * Where each section of the one long Settings page now lives, by its old `#anchor` (W1 §4.2): the spending limits and
 * pacing, the model and the key on the Agent tab's pages; the pull request limits on Settings' own page; what you work
 * on, its filters and ignored repos on the work page, whose dialogs open at their anchor. Links in the app use it, and
 * the summary sends an old link (a bookmark, a notice) on to it. Anchors not here (`#email`, `#danger`) stay on the
 * summary.
 */
const ANCHORS: Record<string, Route> = {
  limits: SETTINGS_PATHS.budget,
  pacing: `${SETTINGS_PATHS.budget}#pacing` as Route,
  'more-limits': `${SETTINGS_PATHS.budget}#more-limits` as Route,
  agent: SETTINGS_PATHS.agent,
  prs: SETTINGS_PATHS.pullRequests,
  access: SETTINGS_PATHS.keys,
  github: SETTINGS_PATHS.github,
  modes: `${SETTINGS_PATHS.work}#modes` as Route,
  work: `${SETTINGS_PATHS.work}#work` as Route,
  ignored: `${SETTINGS_PATHS.work}#ignored` as Route,
  rules: `${SETTINGS_PATHS.work}#rules` as Route,
  'own-agent': `${SETTINGS_PATHS.ownAgent}#own-agent` as Route,
  // Pause and autopilot were here, then on the Agent tab (`#hosted-level`): the hosted agent's level has its own page.
  pause: WORKSPACE_PATHS.agentLevel,
  'hosted-level': WORKSPACE_PATHS.agentLevel,
  autopilot: `${WORKSPACE_PATHS.agentLevel}#autopilot` as Route,
};

/** The guided switch to a mode with a list. */
export const switchPathOf = (mode: ContributeSetListMode): Route =>
  `${WORKSPACE_PATHS.settingsWork}/switch/${mode.toLowerCase()}` as Route;

/** The page an old Settings `#anchor` is on now, or null when it stays on the summary. */
export const movedAnchorOf = (anchor: string): Route | null =>
  Object.hasOwn(ANCHORS, anchor) ? ANCHORS[anchor] : null;

/** The summary's groups that took a new name with the regrouping, by their old anchor. */
const RENAMED_ANCHORS: Record<string, string> = {
  'for-learning': 'learn-preferences',
  'for-contributing': 'contribute-preferences',
  'pull-requests': 'pr-limits',
};

/** A section's anchor on the summary now: its new name for a renamed group, else itself. */
export const renamedAnchorOf = (anchor: string): string =>
  Object.hasOwn(RENAMED_ANCHORS, anchor) ? RENAMED_ANCHORS[anchor] : anchor;

/** Where a Settings section is: its own page, or the summary at its anchor. */
export const settingsPathOf = (anchor: string): Route =>
  movedAnchorOf(anchor) ?? (`${SETTINGS_PATHS.summary}#${anchor}` as Route);

/**
 * The page of one attempt, by its id alone: `/my/pull-requests/by-attempt/<id>`, which finds the attempt and goes on to
 * its page, the query kept (`?resume=`, `?move=`, `?session=next`). `view: 'lesson'` asks for a Learn attempt's
 * lesson. Every row of a list links this way: a row is one attempt.
 */
export function pullRequestByAttemptPath(
  attemptId: string,
  opts: { view?: 'lesson'; query?: Record<string, string> } = {},
): Route {
  const path = `${WORKSPACE_PATHS.pullRequests}/by-attempt/${encodeURIComponent(attemptId)}`;
  const query = new URLSearchParams({ ...(opts.view ? { view: opts.view } : {}), ...(opts.query ?? {}) }).toString();
  return (query ? `${path}?${query}` : path) as Route;
}

/**
 * An issue the user worked on, as the pull request's page names it: `repo` is `owner/name`. `earlier` is the id of an
 * older first attempt on the issue (the person discarded one and started again): its page sits under `earlier/<id>`.
 */
export type IssueRef = { repo: string; issue: number; earlier?: string | null };

/**
 * The pull request's page, by repo and issue: `/my/pull-requests/<owner>/<repo>/<issue>`, or an earlier attempt's under
 * it. `view` names a session: a run's (`{ run }`), or the next step (`'next'`). The address by repo and issue is what
 * the browser ends on and what people share; a link that knows only an attempt's id uses `pullRequestByAttemptPath`.
 */
export function pullRequestPath(ref: IssueRef, view?: { run: string } | 'next'): Route {
  const [owner = '', name = ''] = ref.repo.split('/');
  const issue = `${WORKSPACE_PATHS.pullRequests}/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/${ref.issue}`;
  const base = ref.earlier ? `${issue}/earlier/${encodeURIComponent(ref.earlier)}` : issue;
  if (view === 'next') return `${base}?session=next` as Route;
  return (view ? `${base}/runs/${encodeURIComponent(view.run)}` : base) as Route;
}

/**
 * A Learn fix's walkthrough before its pull request opens, the fixer's own: `/my/pull-requests/<owner>/<repo>/<issue>/
 * walkthrough`, the latest attempt on the issue.
 */
export const pullRequestWalkthroughPath = (ref: Pick<IssueRef, 'repo' | 'issue'>) =>
  `${pullRequestPath(ref)}/walkthrough` as Route;

/**
 * Approve and send, one card for both products, on the pull request's page while the fix waits for it:
 * `/my/pull-requests/<owner>/<repo>/<issue>#approve`. The old `/approve` address leads there too.
 */
export const pullRequestApprovePath = (ref: Pick<IssueRef, 'repo' | 'issue'>) =>
  `${pullRequestPath(ref)}#approve` as Route;

/** Learn's Issues page, as Learn's own paths write it. */
export const LEARN_ISSUES = '/learn/issues' as Route;

/**
 * Where the person picks an issue, by side: the Contribute tab's issues, or Learn's Issues page.
 */
export const PICK_ISSUE_PATHS = {
  fix: '/contribute#issues' as Route,
  learn: LEARN_ISSUES,
} as const;

/** A lesson's page, `/learn/lessons/<slug>`, as Learn's own paths write it: the line on the page of one issue links it. */
export const issueLessonPath = (slug: string): Route => `/learn/lessons/${encodeURIComponent(slug)}` as Route;

/**
 * The Start page for one issue: `/my/start/<owner>/<repo>/<issue>`. `lesson` asks for its lesson mode (`?lesson=1`);
 * `from: 'contribute'` sends lesson mode's back link to Contribute's issues instead of Learn's; `from: 'learn'` names
 * Learn as where the person came from (an old Learn address for the issue).
 */
export function startPath(
  ref: Pick<IssueRef, 'repo' | 'issue'>,
  opts: { lesson?: boolean; from?: 'contribute' | 'learn' } = {},
): Route {
  const [owner = '', name = ''] = ref.repo.split('/');
  const path = `/my/start/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/${ref.issue}`;
  const query = new URLSearchParams({
    ...(opts.lesson ? { lesson: '1' } : {}),
    ...(opts.from ? { from: opts.from } : {}),
  });
  const text = query.toString();
  return (text ? `${path}?${text}` : path) as Route;
}
