import type {
  LearnIssueLesson,
  PullRequestApproval,
  PullRequestChange,
  PullRequestCheck,
  PullRequestChecks,
  PullRequestFile,
  PullRequestList,
  PullRequestListRow,
  PullRequestOnlyYou,
  PullRequestPage,
  PullRequestReply,
  PullRequestRound,
  PullRequestRoundAsk,
  PullRequestsMerged,
  PullRequestWalkthroughCard,
  PullRequestWaysOn,
} from './pull-request-page.types';
import { pullRequestProgressOf } from './pull-request-progress';
import { countOrZero, nonBlankText, recordOrNull } from '@/lib/parse/unknown';
import type {
  PullRequestBox,
  PullRequestCheckClass,
  PullRequestListGroup,
  PullRequestListMark,
  PullRequestOutcome,
  PullRequestRoundCloser,
  PullRequestRoundNotNeeded,
  PullRequestRoundState,
  PullRequestStage,
} from '@/types/generated/graphql';

/*
 * The pull request's page, Approve and the list of pull requests as the API answers them, read tolerantly: a field the
 * API does not answer (an older API, a field added later) takes its quiet default, a part of another shape is left
 * out, and a read with none of what makes it one is null, which the page answers as "did not load".
 */

const numberOf = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;
/** A count the API leaves null when it would be zero: null for none. */
const someOf = (value: unknown): number | null => {
  const n = numberOf(value);
  return n !== null && n > 0 ? Math.floor(n) : null;
};
const listOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const oneOf = <T extends string>(value: unknown, values: readonly T[]): T | null =>
  values.includes(value as T) ? (value as T) : null;
const present = <T>(value: T | null): value is T => value !== null;

const STAGES: readonly PullRequestStage[] = ['FIX', 'WALKTHROUGH', 'APPROVE', 'REVIEW', 'MERGED'];
const ROUND_STATES: readonly PullRequestRoundState[] = ['WAITING', 'WORKING', 'READY', 'SENT', 'NOT_NEEDED'];
const NOT_NEEDED: readonly PullRequestRoundNotNeeded[] = [
  'FAILS_ON_BASE',
  'ASKS_NOTHING',
  'ALREADY_ANSWERED',
  'BOT_IS_WRONG',
  'OTHER',
];
const CLOSERS: readonly PullRequestRoundCloser[] = ['PERSON', 'GITRANKS'];
const CHECK_CLASSES: readonly PullRequestCheckClass[] = ['AGENT_CAN_FIX', 'NEEDS_YOU', 'NOT_YOURS'];
const OUTCOMES: readonly PullRequestOutcome[] = ['SILENT', 'REPO_OUT'];
const GROUPS: readonly PullRequestListGroup[] = ['NEEDS_YOU', 'IN_PROGRESS', 'ENDED'];
const MARKS: readonly PullRequestListMark[] = ['NEEDS_YOU', 'AGENT_WORKING', 'MAINTAINERS', 'MERGED'];

/** A lesson an issue or a fix is linked to; null without its slug and title. */
function issueLessonOf(value: unknown): LearnIssueLesson | null {
  const lesson = recordOrNull(value);
  const slug = nonBlankText(lesson?.slug);
  const title = nonBlankText(lesson?.title);
  if (!lesson || !slug || !title) return null;
  return { slug, title, course: nonBlankText(lesson.course) ?? '', courseName: nonBlankText(lesson.courseName) ?? '' };
}

/** An `owner/name` the API gives. */
const repoOf = (value: unknown): string | null => {
  const repo = nonBlankText(value);
  return repo && /^[^/\s]+\/[^/\s]+$/.test(repo) ? repo : null;
};

/** An address of this site the API gives (a way on, a row's page): a path, never another site's address. */
export function sitePathOf(value: unknown): string | null {
  const path = nonBlankText(value);
  return path?.startsWith('/') && !path.startsWith('//') && !path.includes('\\') ? path : null;
}

function askOf(value: unknown): PullRequestRoundAsk | null {
  const ask = recordOrNull(value);
  const kind = nonBlankText(ask?.kind);
  const author = nonBlankText(ask?.author);
  if (!ask || !kind || !author) return null;
  return {
    id: nonBlankText(ask.id),
    kind,
    author,
    bot: ask.bot === true,
    excerpt: nonBlankText(ask.excerpt),
    comments: someOf(ask.comments),
    url: nonBlankText(ask.url) ?? '',
  };
}

function replyOf(value: unknown): PullRequestReply | null {
  const reply = recordOrNull(value);
  const id = nonBlankText(reply?.id);
  if (!reply || !id) return null;
  return {
    id,
    to: nonBlankText(reply.to) ?? 'a comment',
    text: typeof reply.text === 'string' ? reply.text : '',
    leftOut: reply.leftOut === true,
  };
}

function roundOf(value: unknown): PullRequestRound | null {
  const round = recordOrNull(value);
  const n = numberOf(round?.n);
  const state = oneOf(round?.state, ROUND_STATES);
  if (!round || n === null || n < 1 || !state) return null;
  return {
    n: Math.floor(n),
    state,
    openedAt: nonBlankText(round.openedAt) ?? '',
    asked: listOf(round.asked).map(askOf).filter(present),
    did: nonBlankText(round.did),
    commits: someOf(round.commits),
    replies: listOf(round.replies).map(replyOf).filter(present),
    sentAt: nonBlankText(round.sentAt),
    since: listOf(round.since).map(askOf).filter(present),
    notNeeded: oneOf(round.notNeeded, NOT_NEEDED),
    closedBy: oneOf(round.closedBy, CLOSERS),
    prompt: nonBlankText(round.prompt),
  };
}

function checkOf(value: unknown): PullRequestCheck | null {
  const check = recordOrNull(value);
  const name = nonBlankText(check?.name);
  const kind = oneOf(check?.class, CHECK_CLASSES);
  if (!check || !name || !kind) return null;
  return { name, class: kind, reason: nonBlankText(check.reason) ?? '', url: nonBlankText(check.url) ?? '' };
}

function checksOf(value: unknown): PullRequestChecks | null {
  const checks = recordOrNull(value);
  if (!checks) return null;
  return {
    pass: someOf(checks.pass),
    agentCanFix: someOf(checks.agentCanFix),
    needsYou: someOf(checks.needsYou),
    notYours: someOf(checks.notYours),
    rows: listOf(checks.rows).map(checkOf).filter(present),
  };
}

function changeOf(value: unknown): PullRequestChange | null {
  const change = recordOrNull(value);
  if (!change) return null;
  return {
    summary: nonBlankText(change.summary),
    files: countOrZero(change.files),
    added: countOrZero(change.added),
    removed: countOrZero(change.removed),
  };
}

function walkthroughCardOf(value: unknown): PullRequestWalkthroughCard | null {
  const card = recordOrNull(value);
  if (!card) return null;
  return {
    questions: countOrZero(card.questions),
    answered: countOrZero(card.answered),
    passedAt: nonBlankText(card.passedAt),
    readers: someOf(card.readers),
    shared: card.shared === true,
  };
}

function onlyYouOf(value: unknown): PullRequestOnlyYou | null {
  const item = recordOrNull(value);
  const kind = nonBlankText(item?.kind);
  if (!item || !kind) return null;
  return { kind, text: nonBlankText(item.text) ?? '', url: nonBlankText(item.url) };
}

function waysOnOf(value: unknown): PullRequestWaysOn | null {
  const ways = recordOrNull(value);
  if (!ways) return null;
  return {
    lessonQuestions: sitePathOf(ways.lessonQuestions),
    lessonIssues: sitePathOf(ways.lessonIssues),
    course: sitePathOf(ways.course),
  };
}

/** The page of one pull request; null when the read is not one (nothing, or none of what makes it one). */
export function pullRequestPageOf(value: unknown): PullRequestPage | null {
  const page = recordOrNull(value);
  const attemptId = nonBlankText(page?.attemptId);
  const repo = repoOf(page?.repo);
  const issueNumber = numberOf(page?.issueNumber);
  // A box this UI does not know yet is kept: its words are the plain default.
  const box = nonBlankText(page?.box) as PullRequestBox | null;
  const stage = oneOf(page?.stage, STAGES);
  if (!page || !attemptId || !repo || issueNumber === null || !box || !stage) return null;
  const made = page.made === 'LEARN' ? 'LEARN' : 'CONTRIBUTE';
  const stages = listOf(page.stages)
    .map((each) => oneOf(each, STAGES))
    .filter(present);
  return {
    attemptId,
    made,
    hosted: page.hosted === true,
    agent: nonBlankText(page.agent),
    repo,
    issueNumber,
    issueTitle: nonBlankText(page.issueTitle) ?? `${repo} #${issueNumber}`,
    issueUrl: nonBlankText(page.issueUrl) ?? `https://github.com/${repo}/issues/${issueNumber}`,
    number: someOf(page.number),
    url: nonBlankText(page.url),
    lesson: issueLessonOf(page.lesson),
    lessonConfirmed: page.lessonConfirmed === true,
    stages: stages.includes(stage) ? stages : [...stages, stage],
    stage,
    working: page.working === true,
    box,
    round: someOf(page.round),
    openingStep: someOf(page.openingStep),
    autoSend: page.autoSend === true,
    stoppedAtLimit: page.stoppedAtLimit === true,
    onlyYou: listOf(page.onlyYou).map(onlyYouOf).filter(present),
    change: changeOf(page.change),
    walkthrough: made === 'LEARN' ? walkthroughCardOf(page.walkthrough) : null,
    rounds: listOf(page.rounds)
      .map(roundOf)
      .filter(present)
      .sort((a, b) => b.n - a.n),
    since: listOf(page.since).map(askOf).filter(present),
    checks: checksOf(page.checks),
    rules: nonBlankText(page.rules),
    lessonToAsk: page.lessonToAsk === true,
    outcome: oneOf(page.outcome, OUTCOMES),
    waysOn: made === 'LEARN' ? waysOnOf(page.waysOn) : null,
    progress: pullRequestProgressOf(page.progress),
  };
}

function fileOf(value: unknown): PullRequestFile | null {
  const file = recordOrNull(value);
  const path = nonBlankText(file?.path);
  if (!file || !path) return null;
  return { path, added: countOrZero(file.added), removed: countOrZero(file.removed) };
}

/** What Approve needs before the press; null when the read is not one. */
export function pullRequestApprovalOf(value: unknown): PullRequestApproval | null {
  const approval = recordOrNull(value);
  const change = changeOf(approval?.change);
  if (!approval || typeof approval.title !== 'string' || typeof approval.description !== 'string' || !change) {
    return null;
  }
  const files = listOf(approval.files).map(fileOf).filter(present);
  return {
    title: approval.title,
    description: approval.description,
    footer: typeof approval.footer === 'string' ? approval.footer : '',
    titlePrefix: nonBlankText(approval.titlePrefix),
    signOffNeeded: approval.signOffNeeded === true,
    signOffOn: approval.signOffOn === true,
    // A read that does not say counts as allowed: the send says so if it is not.
    githubAllowed: approval.githubAllowed !== false,
    walkthroughPassed: typeof approval.walkthroughPassed === 'boolean' ? approval.walkthroughPassed : null,
    lessonLater: issueLessonOf(approval.lessonLater),
    change,
    files,
    filesTotal: Math.max(countOrZero(approval.filesTotal), files.length),
  };
}

/** A row of the person's pull requests; null when it is not one. */
export function pullRequestRowOf(value: unknown): PullRequestListRow | null {
  const raw = recordOrNull(value);
  const attemptId = nonBlankText(raw?.attemptId);
  const repo = nonBlankText(raw?.repo);
  const issueNumber = numberOf(raw?.issueNumber);
  const title = nonBlankText(raw?.title);
  const box = nonBlankText(raw?.box) as PullRequestBox | null;
  const since = nonBlankText(raw?.since);
  const group = oneOf(raw?.group, GROUPS);
  if (!raw || !attemptId || !repo?.includes('/') || issueNumber === null || !title || !box || !since || !group) {
    return null;
  }
  // The row's page: the API's when it gives one, the issue's when it does not say (an older API), none when it says
  // the repository's name is not known.
  const path = 'path' in raw ? sitePathOf(raw.path) : undefined;
  return {
    attemptId,
    made: raw.made === 'CONTRIBUTE' ? 'CONTRIBUTE' : 'LEARN',
    repo,
    issueNumber,
    issueUrl: nonBlankText(raw.issueUrl) ?? `https://github.com/${repo}/issues/${issueNumber}`,
    number: numberOf(raw.number),
    url: nonBlankText(raw.url),
    title,
    group,
    box,
    round: numberOf(raw.round),
    mark: oneOf(raw.mark, MARKS),
    agent: nonBlankText(raw.agent),
    costUsd: numberOf(raw.costUsd),
    lesson: issueLessonOf(raw.lesson),
    pageRemoved: raw.pageRemoved === true,
    since,
    ...(raw.stoppedAtLimit === true ? { stoppedAtLimit: true } : {}),
    ...(path === undefined ? {} : { path }),
  };
}

/** The list of the person's pull requests; null when the read is not one. */
export function pullRequestListOf(value: unknown): PullRequestList | null {
  const list = recordOrNull(value);
  if (!list || !Array.isArray(list.rows)) return null;
  const rows = list.rows.map(pullRequestRowOf).filter(present);
  const open = countOrZero(list.open);
  return {
    rows,
    open,
    limit: Math.max(countOrZero(list.limit), open),
    atLimit: list.atLimit === true,
    more: nonBlankText(list.more),
  };
}

/**
 * The list's newest merged pull request; null when the API sent none (an API older than it) or sent one that is not a
 * row, so the page says it could not read rather than "nothing merged".
 */
export function pullRequestsMergedOf(value: unknown): PullRequestsMerged | null {
  const merged = recordOrNull(value);
  if (!merged) return null;
  if (merged.newest === null) return { newest: null, newestPublicPage: false };
  const newest = pullRequestRowOf(merged.newest);
  return newest ? { newest, newestPublicPage: merged.newestPublicPage === true } : null;
}
