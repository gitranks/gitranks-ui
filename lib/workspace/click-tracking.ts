import { isContributePath, isInsidePath, isMyPath } from './path-matchers';

/**
 * Where a click into Contribute came from: one id per place on the site that links there. Add a place here, then mark
 * its link (or the section around its links) with `contributeSource('<id>')`:
 *
 *   <Link href="/contribute" {...contributeSource('landing_block')}>
 *
 * A link to Contribute with no mark is still counted, as `other`.
 */
export const CONTRIBUTE_SOURCES = [
  /** The announcement bar above the header, now removed: kept so clicks this browser saved from it still count. */
  'top_bar',
  /** The Contribute section of the home page. */
  'landing_block',
  /** "Contribute" in the header menu. */
  'main_menu',
  /** "Issues for you" on the signed-in user's own profile. */
  'profile_issues_block',
  /** The Contribute block a visitor sees on a profile. */
  'profile_visitor_block',
  'footer',
  /** The action buttons of Contribute's own landing: the step from reading about it to starting. */
  'contribute_landing',
  /** GitRanks Learn: a shared lesson's page, and a result page. */
  'learn_lesson',
  'learn_result',
  /** GitRanks Learn's section of the home page, as a visitor sees it. */
  'learn_promo_landing',
  /** GitRanks Learn suggested on the home page to a signed-in user it may suit, in the Contribute section's place. */
  'learn_promo_signed_in',
  /** GitRanks Learn suggested on the signed-in user's own profile, in the Contribute block's place. */
  'learn_promo_profile',
  /** "Learn" in the header menu. */
  'learn_menu',
  /** The Learn tab: Show my issues (the goal question), Start a lesson on an issue, Take this lesson on a practice card. */
  'learn_home_goal',
  'learn_home_issue',
  'learn_home_practice',
  /** A practice lesson: Skip it, pick your issue; Start on an issue once it is passed. */
  'learn_practice_skip',
  'learn_practice_passed_issue',
  /** The Start page for one issue with a lesson (and Learn's older address of it): a connect made there, and its views. */
  'learn_start',
  /** Copy the prompt, on the Start page with a lesson. */
  'learn_start_copy',
  /** The Start page for one issue, Fix it: a connect made there, and its views. */
  'contribute_start',
  /** Copy the prompt, on the Start page, Fix it. */
  'contribute_start_copy',
  /**
   * The flow that starts Contribute: Sign in with GitHub on a box of Your agent, Connect your agent and Use a Claude
   * key there, Start on a row and Skip for now on Your first issue. `contribute_flow_work` was Continue on a first step
   * the flow no longer has: kept so the clicks counted under it still read.
   */
  'contribute_flow_work',
  'contribute_flow_sign_in',
  'contribute_flow_own',
  'contribute_flow_key',
  'contribute_flow_issue',
  'contribute_flow_skip',
  /** Start learning, on Learn's landing. */
  'learn_landing',
  /** "Finish setting up", once an agent is connected: the connect page that stays, and the consent page. */
  'contribute_finish_setup',
  /** The Contribute sign set from the browser, on Your first issue: reported once it is set, never clicked. */
  'contribute_setup_marked',
  /** Copy the prompt on the page for a client with no terminal. */
  'contribute_continue_copy',
  /**
   * Copy the prompt that asks the own agent for an issue: on Contribute home and on Your first issue; on an issue held in
   * full, the prompt that names that issue (by its button or Enter).
   */
  'contribute_home_copy',
  'contribute_flow_copy',
  'contribute_issue_copy',
  /**
   * Approve and send pressed on a Contribute fix, by click or by its key; `contribute_github_grant`: GitHub's permission
   * asked for, from any page.
   */
  'contribute_approve',
  'contribute_github_grant',
  /** The workspace's own tabs: moving between them is never counted (`clickOf` drops it on every page). */
  'workspace_tab',
  /** A link to Contribute that carries no mark. */
  'other',
] as const;

export type ContributeSource = (typeof CONTRIBUTE_SOURCES)[number];

export const CONTRIBUTE_SOURCE_ATTR = 'data-contribute-source';

/**
 * The mark, spread onto a link or button (it counts every click on it), or onto a section (it names the source of
 * every link to Contribute inside).
 */
export const contributeSource = (source: ContributeSource) => ({ [CONTRIBUTE_SOURCE_ATTR]: source }) as const;

/**
 * Sources whose links sit on Contribute's own pages and the workspace's under `/my` (its landing's buttons, the steps of
 * its flow, the header's Learn on every page, and the Start page's Copy the prompt); any other click there is moving
 * around inside it.
 */
const INSIDE_SOURCES: ReadonlySet<string> = new Set<ContributeSource>([
  'contribute_landing',
  'contribute_flow_work',
  'contribute_flow_sign_in',
  'contribute_flow_own',
  'contribute_flow_key',
  'contribute_flow_issue',
  'contribute_flow_skip',
  'learn_menu',
  'learn_start_copy',
  'contribute_start_copy',
  'contribute_finish_setup',
  'contribute_home_copy',
  'contribute_flow_copy',
  'contribute_issue_copy',
  'contribute_continue_copy',
]);

/**
 * The steps on the way to a first pull request (setup finished, a prompt copied, approve, GitHub's permission): counted,
 * never remembered for a later connect, which keeps naming the click that led into Contribute.
 */
const STEP_SOURCES: ReadonlySet<string> = new Set<ContributeSource>([
  'contribute_finish_setup',
  'contribute_setup_marked',
  'contribute_home_copy',
  'contribute_flow_copy',
  'contribute_issue_copy',
  'contribute_continue_copy',
  'contribute_approve',
  'contribute_github_grant',
]);

/** A source that is a step on the way to a first pull request (`STEP_SOURCES`). */
export const isStepSource = (source: string): boolean => STEP_SOURCES.has(source);

/**
 * A click on a step of the flow that starts Contribute: counted, never remembered for a later connect, which keeps
 * naming the click that led into the flow.
 */
export const isFlowSource = (source: string): boolean => source.startsWith('contribute_flow_');

export const CLICK_REPORT_PATH = '/api/contribute/click';

/** The workspace tabs' own mark. */
const TAB_SOURCE: ContributeSource = 'workspace_tab';

/** `learn_view` and `learn_click`: something of Learn's shown, or a click on it, named by `event` and `source`. */
export type ClickKind = 'click' | 'landing' | 'connect' | 'learn_view' | 'learn_click';
export type ConnectWay = 'key' | 'agent';

/** Where a Learn event happened: one of Learn's pages, or one of its suggestions; or the Start page in Fix mode. */
export type LearnSource = Extract<ContributeSource, `learn_${string}`> | 'contribute_start';

/**
 * What a Learn report counts: something shown (`learn_view`: a lesson's page, a result page, a suggestion) or a click
 * (`learn_click`: a reaction, a suggestion followed or turned down), where (`source`), and one short detail (`yes`/`no`).
 */
export type LearnEvent =
  | {
      kind: 'learn_view';
      /**
       * `learn_start_view`: the Start page with a lesson shown; `learn_start_claimed`: it went on to the lesson. The
       * Start page in Fix mode sends `contribute_start_view` and `contribute_start_claimed` the same way.
       */
      event:
        | 'promo_shown'
        | 'learn_start_view'
        | 'learn_start_claimed'
        | 'contribute_start_view'
        | 'contribute_start_claimed';
      source: LearnSource;
    }
  | {
      kind: 'learn_click';
      event: 'reaction_clicked' | 'promo_clicked' | 'promo_dismissed';
      source: LearnSource;
      detail?: string;
    };

/** How the visit began: the address's campaign tags and the other site it came from. */
export type Entry = { utmSource?: string; utmMedium?: string; utmCampaign?: string; referrerHost?: string };

export type ClickReport = Entry & {
  kind: ClickKind;
  path: string;
  source?: string;
  target?: string;
  /** A Learn report's event, its detail and its lesson. */
  event?: string;
  detail?: string;
  lesson?: string;
  /** A connect: the tag this tab came with, and when. */
  touch?: { tag: string; landedAt: string };
};

/** The link's path when it stays on this site, without query or hash. */
function pathOf(href: string | null | undefined, origin: string): string | null {
  if (!href) return null;
  try {
    const url = new URL(href, origin);
    return url.origin === origin ? url.pathname : null;
  } catch {
    return null;
  }
}

export type ClickFacts = {
  /** The mark on the clicked link or button itself. */
  own?: string | null;
  /** The mark on the nearest section around it. */
  around?: string | null;
  /** The clicked link's `href`; none for a button. */
  href?: string | null;
  /** The page the click happened on. */
  pagePath: string;
  origin: string;
};

/**
 * What a click counts as, or null when it is not a step into Contribute: a marked link or button always counts under
 * its own mark; a link to Contribute or the workspace under `/my` counts under the section's mark, else as `other`. On
 * those pages only the marks made for them count. The workspace's tabs never count, on any page.
 */
export function clickOf({
  own,
  around,
  href,
  pagePath,
  origin,
}: ClickFacts): { source: string; target?: string } | null {
  if (own === TAB_SOURCE || around === TAB_SOURCE) return null;
  const path = pathOf(href, origin);
  const target = path && isInsidePath(path) ? path : null;
  const source = own || (target ? around || 'other' : null);
  if (!source) return null;
  if (isInsidePath(pagePath) && !INSIDE_SOURCES.has(source)) return null;
  return path ? { source, target: path } : { source };
}

const tagOf = (params: URLSearchParams, name: string) =>
  params.get(name)?.trim().toLowerCase().slice(0, 64) || undefined;

/**
 * Links of ours that carry no campaign tags but say where they were put: an agent sending its person to sign in
 * (`/contribute?start=agent`, and the own-agent step it leads to, `?from=agent`) and the footer of a pull request we
 * opened (`/contribute/maintainers?from=<attempt>`).
 */
function implicitSourceOf(pathname: string, params: URLSearchParams): string | undefined {
  if (params.get('start') === 'agent') return 'mcp_agent';
  if (/^\/contribute\/start\/agent\/own\/?$/.test(pathname) && params.get('from') === 'agent') return 'mcp_agent';
  // Where `?start=agent` sends a signed-in visitor, before the page (and this) runs.
  if (/^\/my\/agent\/connect\/?$/.test(pathname)) return 'mcp_agent';
  if (/^\/contribute\/maintainers\/?$/.test(pathname) && params.has('from')) return 'pr_footer';
  return undefined;
}

/**
 * The visit's entry, read once from its first page: `utm_source` (else `ref`, which Product Hunt adds to the links it
 * sends, else what the link itself says, `implicitSourceOf`), `utm_medium`, `utm_campaign` and the other site it came
 * from.
 */
export function entryOf(pathname: string, search: string, referrer: string, origin: string): Entry {
  const params = new URLSearchParams(search);
  let referrerHost: string | undefined;
  let fromUs = false;
  try {
    const url = referrer ? new URL(referrer) : null;
    fromUs = url?.origin === origin;
    if (url && !fromUs) referrerHost = url.hostname.toLowerCase();
  } catch {
    // not an address: no referrer
  }
  const entry: Entry = {
    // Our own links that say where they were put mean it only from outside: a profile's link to `?start=agent`, opened
    // in a new tab, is the profile's click, not an agent's.
    utmSource:
      tagOf(params, 'utm_source') ?? tagOf(params, 'ref') ?? (fromUs ? undefined : implicitSourceOf(pathname, params)),
    utmMedium: tagOf(params, 'utm_medium'),
    utmCampaign: tagOf(params, 'utm_campaign'),
    referrerHost,
  };
  return Object.fromEntries(Object.entries(entry).filter(([, value]) => value)) as Entry;
}

/**
 * A visit that started on Contribute: its first page is one of Contribute's, or a workspace page under `/my` whose
 * entry names a source (an email's tagged link, an agent sending its person to connect it); a bookmark of one is not.
 */
export const isLanding = (pagePath: string, entry: Entry = {}) =>
  isContributePath(pagePath) || (isMyPath(pagePath) && !!entry.utmSource);

/** Whether an entry names a channel: campaign tags or another site. A visit typed in or bookmarked names none. */
export const namesChannel = (entry: Entry) => Boolean(entry.utmSource || entry.utmCampaign || entry.referrerHost);

/** The first visit's entry that named a channel, kept in this browser for the connect it may lead to. */
export type FirstEntry = { entry: Entry; at: number };

/** How long a click is remembered for the connect it may lead to. */
export const LAST_CLICK_DAYS = 30;

export type LastClick = { source: string; path: string; at: number };

/** The remembered click, when it is whole and recent enough to have led to this connect. */
export function lastClickOf(stored: string | null, now: number): LastClick | null {
  if (!stored) return null;
  try {
    const value = JSON.parse(stored) as Partial<LastClick> | null;
    if (typeof value?.source !== 'string' || typeof value.path !== 'string' || typeof value.at !== 'number')
      return null;
    const age = now - value.at;
    return age >= 0 && age <= LAST_CLICK_DAYS * 24 * 60 * 60 * 1000 ? (value as LastClick) : null;
  } catch {
    return null;
  }
}

/** The first entry on record, when it is whole and recent enough (`LAST_CLICK_DAYS`) to have led to this connect. */
export function firstEntryOf(stored: string | null, now: number): Entry | null {
  if (!stored) return null;
  try {
    const value = JSON.parse(stored) as Partial<FirstEntry> | null;
    if (!value?.entry || typeof value.entry !== 'object' || typeof value.at !== 'number') return null;
    const age = now - value.at;
    if (age < 0 || age > LAST_CLICK_DAYS * 24 * 60 * 60 * 1000) return null;
    const entry = Object.fromEntries(
      Object.entries(value.entry).filter(
        ([key, field]) =>
          ['utmSource', 'utmMedium', 'utmCampaign', 'referrerHost'].includes(key) && typeof field === 'string',
      ),
    ) as Entry;
    return namesChannel(entry) ? entry : null;
  } catch {
    return null;
  }
}
