import type { Route } from 'next';

import { REPO_TIER_NAMES, TIER_NAMES } from '@/lib/app-consts';
import { languageColorOf } from '@/lib/languages/language-colors';
import type {
  IssueHintFieldsFragment,
  IssueLooksTodayFieldsFragment,
  IssueNumbersFieldsFragment,
} from '@/lib/workspace/graphql/issue-page.generated';
import { ISSUE_VIEW_PARAM, learnIssuesPathOf, learnIssuesViewOf } from '@/lib/workspace/path-matchers';
import { PICK_ISSUE_PATHS } from '@/lib/workspace/paths';
import type { ContributeIssueSize, IssueOutReason } from '@/types/generated/graphql';

/**
 * The words of a masked issue, its page and the window that says why details are hidden: one place, so the row, the
 * page and their specs read the same sentences.
 */

/** How long a full issue is held for the person who pressed "See the full issue" on Learn's pages. */
export const HOLD_MINUTES = 15;
/** The longest note the page takes after giving an issue back. */
export const OUT_NOTE_MAX = 1_000;
/** The longest request to look again at a closed access. */
export const APPEAL_MAX = 2_000;
/** Hints a masked row shows at most. */
export const HINTS_SHOWN = 2;

/** The page of one issue, by its mask id: the address names no project. */
export const issuePagePath = (id: string): Route => `/my/issues/${encodeURIComponent(id)}` as Route;

/** A mask id as the API writes it: short, letters, digits, `_` and `-`. Anything else names no issue. */
const MASK_ID = /^[A-Za-z0-9_-]{1,64}$/;

/** The mask id in an address or an argument; null for anything else. */
export const maskIdOf = (value: unknown): string | null =>
  typeof value === 'string' && MASK_ID.test(value) ? value : null;

/** The list a person came from, which the page's words, form and back link follow. */
export type IssuePageFrom = 'learn' | 'contribute';

/** Where a press of "See the full issue" was made: one of the two lists, or the owner's block on their profile. */
export type IssueLookFrom = IssuePageFrom | 'profile';

/** The place as the API names it, for a look, a skip and their counts. */
export type IssueSurface = 'LEARN' | 'CONTRIBUTE' | 'PROFILE';

export const issueSurfaceOf = (from: IssueLookFrom): IssueSurface =>
  from === 'learn' ? 'LEARN' : from === 'profile' ? 'PROFILE' : 'CONTRIBUTE';

/** What a list of masked issues shows beside its rows: the viewer's full issues today, and the numbers for the window. */
export type MaskedListReads = {
  /** The viewer's full issues today; null signed out, or when it cannot be read. */
  looks: IssueLooksTodayFieldsFragment | null;
  numbers: Pick<IssueNumbersFieldsFragment, 'read' | 'kept'> | null;
};

/** A list's reads when none were made: no looks line, no numbers. */
export const NO_MASKED_READS: MaskedListReads = { looks: null, numbers: null };

/** The parameter a sign-in's return carries: the person pressed "See the full issue" before signing in. */
export const ISSUE_LOOK_PARAM = 'look';

/**
 * The page of one issue with where the person came from, and (back from the sign-in) the press they made. From Learn,
 * `view` is the query of the Issues view the person was on: its filters ride along (`learnIssuesViewOf`, nothing
 * else), so the page's way back opens that view again.
 */
export function issuePageHrefOf(id: string, from: IssuePageFrom, pressed = false, view?: string | null): Route {
  const query = new URLSearchParams({ from });
  if (from === 'learn' && view) {
    for (const [key, value] of learnIssuesViewOf(new URLSearchParams(view))) query.set(key, value);
  }
  if (pressed) query.set(ISSUE_LOOK_PARAM, '1');
  return `${issuePagePath(id)}?${query}` as Route;
}

/**
 * "← Issues" and every end's "Back to Issues" on the page of one issue: the list the person came from. From Learn
 * (`from`, the address's `?from=`: `learn`), Learn's Issues page with the filters the address carries (`query`); from
 * Contribute, Contribute's issues. When the address does not say (a link without `from`), Learn's Issues for a person
 * who uses Learn, else Contribute's.
 */
export function issuePageBackOf(
  from: unknown,
  query: URLSearchParams,
  usesLearn: boolean,
): { href: Route; label: string } {
  const learn = from === 'learn' || (from !== 'contribute' && usesLearn);
  return { href: learn ? learnIssuesPathOf(query) : PICK_ISSUE_PATHS.fix, label: 'Issues' };
}

/**
 * The page of one issue a new account was on when it was sent to Contribute's home to be set up (`?issue=` with
 * `from`, the Learn view and `look`, as `settingUpHomeOf` carries them): where the home sends it back once ready, the
 * view's filters checked again (`issuePageHrefOf`). Null for none.
 */
export function issuePageCarriedOf(query: Record<string, string | string[] | undefined>): Route | null {
  const id = maskIdOf(query.issue);
  if (!id) return null;
  const view = query[ISSUE_VIEW_PARAM];
  const from = query.from === 'learn' ? 'learn' : 'contribute';
  return issuePageHrefOf(id, from, query.look === '1', typeof view === 'string' ? view : null);
}

/**
 * Whether a person uses Learn: they saved their setup of Learn (`/learn/setup`, `SAVED`; a guess started by a visit is
 * not a save). A setup that was not read says no.
 */
export const usesLearnOf = (setup: { state: string } | null | undefined): boolean => setup?.state === 'SAVED';

/** The kinds of issue, the icon each one has in the row, and its name. */
export const ISSUE_KINDS = {
  bug: 'Bug',
  feature: 'Feature',
  docs: 'Docs',
  tests: 'Tests',
  refactor: 'Refactor',
  performance: 'Performance',
} as const;

export type IssueKind = keyof typeof ISSUE_KINDS;

/** A kind as the API writes it ("bug", "BUG", "Tests"), as the row names it; null for one it does not know. */
export function issueKindOf(kind: string | null | undefined): IssueKind | null {
  const key = kind?.trim().toLowerCase();
  return key && key in ISSUE_KINDS ? (key as IssueKind) : null;
}

const SIZE_WORDS: Record<ContributeIssueSize, string> = {
  S: 'small',
  M: 'medium',
  L: 'large',
  XL: 'very large',
};

/** The size letter's word: "small", "medium", "large", "very large"; null for none, or a letter this site does not know. */
export const sizeWordOf = (size: string | null | undefined): string | null =>
  size && Object.hasOwn(SIZE_WORDS, size) ? SIZE_WORDS[size as ContributeIssueSize] : null;

/** GitHub's colours for the languages issues come in, keyed by lower-case name: the fallback under the viewer's own. */
const GITHUB_LANGUAGE_COLORS: Readonly<Record<string, string>> = {
  typescript: '#3178c6',
  javascript: '#f1e05a',
  python: '#3572a5',
  go: '#00add8',
  rust: '#dea584',
  java: '#b07219',
  php: '#4f5d95',
  ruby: '#701516',
  kotlin: '#a97bff',
  swift: '#f05138',
  'c#': '#178600',
  'c++': '#f34b7d',
  c: '#555555',
  dart: '#00b4ab',
  elixir: '#6e4a7e',
  scala: '#c22d40',
  shell: '#89e051',
  vue: '#41b883',
};

/** An issue's language colour: the viewer's own colours first, then GitHub's, then the site's grey. */
export const issueLanguageColorOf = (language: string | null, colors: Readonly<Record<string, string>> = {}): string =>
  languageColorOf(language, { ...GITHUB_LANGUAGE_COLORS, ...colors });

/** A repository tier's name, 1 Stardust to 7 Supernova; null for none. */
export const projectTierNameOf = (tier: number | null | undefined): string | null =>
  tier && tier >= 1 && tier <= REPO_TIER_NAMES.length ? REPO_TIER_NAMES[tier - 1] : null;

/** One hint in words: always a good sign. */
export function hintTextOf(hint: IssueHintFieldsFragment): string {
  switch (hint.kind) {
    case 'AGREED':
      return 'A maintainer agreed it should be fixed';
    case 'MERGES_OUTSIDE':
      return 'Merges outside pull requests';
    case 'MERGED_HERE':
      if (!hint.count) return 'Fixes merged here through GitRanks';
      return `${hint.count} ${hint.count === 1 ? 'fix' : 'fixes'} merged here through GitRanks`;
  }
}

/** The hints a row shows: the first two the API sends, in its order. */
export const hintsShownOf = (hints: readonly IssueHintFieldsFragment[]): IssueHintFieldsFragment[] =>
  hints.slice(0, HINTS_SHOWN);

/** "18.4k stars", "1 star"; null when not known. */
export function starsTextOf(stars: number | null | undefined): string | null {
  if (stars == null || stars < 0) return null;
  const count =
    stars < 1000
      ? String(stars)
      : new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(stars).toLowerCase();
  return `${count} ${stars === 1 ? 'star' : 'stars'}`;
}

const count = new Intl.NumberFormat('en-US');

/**
 * "You can see 20 full issues a day. 17 left today."; after a fair-use warning, "After a fair-use warning you can see 5
 * full issues a day. 3 left today." Never a zero: with none left, the row's note at the limit.
 */
export function looksLineOf(looks: IssueLooksTodayFieldsFragment): string {
  if (looks.left <= 0) return limitNoteOf(looks);
  const day = `${count.format(looks.limit)} full ${looks.limit === 1 ? 'issue' : 'issues'} a day. ${count.format(looks.left)} left today.`;
  return looks.warned ? `After a fair-use warning you can see ${day}` : `You can see ${day}`;
}

/** The line above Learn's list of masked issues. */
export const LEARN_MASKED_LINE =
  'Five open issues at a time, in the same order for everyone. Skip one, or see it in full and say it is not for you, and the next takes its place.';

/** The line under a list for a visitor, who sees issues in full once signed in. */
export const VISITOR_LOOKS_LINE = 'Seeing an issue in full needs a GitHub sign-in. It costs no money.';

/**
 * The short line above Contribute's list: "12 of 30 full issues left today."; null with none left, where each row's note
 * and the foot's line say so, so no zero is shown.
 */
export function looksShortLineOf(looks: IssueLooksTodayFieldsFragment): string | null {
  if (looks.left <= 0) return null;
  return `${count.format(looks.left)} of ${count.format(looks.limit)} full ${looks.limit === 1 ? 'issue' : 'issues'} left today.`;
}

/**
 * The short line's tip: how the day's limit is worked out, without how many are left (the line says that).
 * "You can see 20 full issues a day: your GitRanks tier (Skilled) gives 20, and every pull request merged through
 * GitRanks adds 5, up to 100."; after a fair-use warning, "After a fair-use warning you can see 5 full issues a day."
 */
export function looksTipOf(looks: IssueLooksTodayFieldsFragment): string {
  const day = `${count.format(looks.limit)} full ${looks.limit === 1 ? 'issue' : 'issues'} a day`;
  if (looks.warned) return `After a fair-use warning you can see ${day}.`;
  const tier = looks.tier ? TIER_NAMES[looks.tier - 1] : null;
  const from = tier
    ? `your GitRanks tier (${tier}) gives ${count.format(looks.base)}`
    : `an account without a GitRanks tier gets ${count.format(looks.base)}`;
  const head = `You can see ${day}: ${from}`;
  const rule = 'pull request merged through GitRanks adds 5, up to 100.';
  if (!looks.merged) return `${head}, and every ${rule}`;
  const added = count.format(looks.limit - looks.base);
  const merged = `your ${count.format(looks.merged)} merged pull ${looks.merged === 1 ? 'request adds' : 'requests add'} ${added}`;
  return `${head}, and ${merged}. Every ${rule}`;
}

/** The row's note at the day's limit. */
export const limitNoteOf = (looks: Pick<IssueLooksTodayFieldsFragment, 'limit'>): string =>
  `You have seen ${looks.limit} full ${looks.limit === 1 ? 'issue' : 'issues'} today. More at 00:00 UTC.`;

/** The page's end at the day's limit: its heading and its sentence. */
export function limitEndOf(looks: IssueLooksTodayFieldsFragment): { title: string; text: string } {
  const title = `You have seen ${looks.limit} full ${looks.limit === 1 ? 'issue' : 'issues'} today`;
  const after = 'You can see more after 00:00 UTC.';
  if (looks.warned) return { title, text: `A fair-use warning holds you at ${looks.limit} a day. ${after}` };
  const tier = looks.tier ? TIER_NAMES[looks.tier - 1] : null;
  const rule = 'Every pull request merged through GitRanks adds 5 a day, up to 100.';
  if (looks.merged) {
    const prs = `${looks.merged} merged pull ${looks.merged === 1 ? 'request adds' : 'requests add'}`;
    const from = tier
      ? `Your GitRanks tier, ${tier}, gives ${looks.base}`
      : `An account without a GitRanks tier gets ${looks.base}`;
    return { title, text: `${from}, and your ${prs} ${looks.limit - looks.base}. ${after} ${rule}` };
  }
  const most = tier
    ? `That is the most for your GitRanks tier, ${tier}.`
    : 'That is the most for an account without a GitRanks tier.';
  return { title, text: `${most} ${after} ${rule}` };
}

/** Whole minutes left until `until`, rounded up; 0 once it is past. */
export const minutesLeftOf = (until: string | Date, now: Date): number =>
  Math.max(0, Math.ceil((new Date(until).getTime() - now.getTime()) / 60_000));

const minutes = (left: number) => `${left} ${left === 1 ? 'minute' : 'minutes'}`;

/** A time of day as the page shows it, "14:32", in the viewer's zone (or the one given). */
export const clockOf = (at: string | Date, timeZone?: string): string =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).format(
    new Date(at),
  );

/** The strip over a held issue: "Held for you until 14:32 · 14 minutes left". */
export function heldLineOf(until: string, now: Date, timeZone?: string): string {
  return `Held for you until ${clockOf(until, timeZone)} · ${minutes(minutesLeftOf(until, now))} left`;
}

/** The strip before the page knows the viewer's zone: "Held for you · 14 minutes left". */
export const heldMinutesLineOf = (until: string, now: Date): string =>
  `Held for you · ${minutes(minutesLeftOf(until, now))} left`;

/**
 * The line under the buttons before the press, holding another issue or not: "Uses 1 of your 17 full issues left
 * today. It is held for you for 15 minutes, and stays in full on your list after that." Without the day's count, its
 * second sentence alone.
 */
export function beforePressLineOf(
  holding: { until: string } | null,
  looks: IssueLooksTodayFieldsFragment | null,
): string {
  const uses = looks && looks.left > 0 ? `Uses 1 of your ${count.format(looks.left)} full issues left today. ` : '';
  return holding
    ? `${uses}Your hold moves here from the issue you hold now; that one stays in full on your list.`
    : `${uses}It is held for you for ${HOLD_MINUTES} minutes, and stays in full on your list after that.`;
}

/**
 * The line under the buttons before the press on Contribute's page, where seeing an issue holds nothing: "Uses 1 of
 * your 17 full issues left today. It stays in full on your list after that." Without the day's count, its second
 * sentence alone.
 */
export function viewLineOf(looks: IssueLooksTodayFieldsFragment | null): string {
  const uses = looks && looks.left > 0 ? `Uses 1 of your ${count.format(looks.left)} full issues left today. ` : '';
  return `${uses}It stays in full on your list after that.`;
}

/**
 * The strip over an issue shown in full that the person does not hold: its line and the words after it. `seen`: free,
 * not held; `free`: the same from Contribute, where seeing it holds nothing; `taken`: someone else works on it;
 * `gone`: it left the pool; `out`: not on the person's list (skipped, given back, or the project is not open to them);
 * `skipped`: skipped on this page just now.
 */
export const ISSUE_STRIPS = {
  seen: { title: 'Not held now', text: 'Someone else may take it before you start.' },
  free: { title: 'Free to start', text: 'Someone else may start it before you do.' },
  taken: { title: 'Someone else is working on this issue now', text: 'If they give it up, you can start it here.' },
  gone: {
    title: 'This issue is no longer open for a fix',
    text: 'It was closed, fixed, or its project left GitRanks.',
  },
  out: {
    title: 'This issue is not on your list',
    text: 'You skipped it or gave it back, or the project is not open to you right now.',
  },
  skipped: { title: 'You skipped this issue', text: 'It will not be shown to you again.' },
} as const;

export type IssueStrip = keyof typeof ISSUE_STRIPS;

/** "Not for me": what "Skip this issue" does, held or not. */
export const notForMeLineOf = (held: boolean): string =>
  held
    ? 'Skip this issue. It leaves your list for good, and others can take it at once.'
    : 'Skip this issue. It leaves your list for good.';

/** The row's note while the person holds another issue. */
export const HOLDING_NOTE = 'Seeing this one gives back the issue you hold now.';
/** The row's note when someone pressed a moment before. */
export const TAKEN_NOTE = 'Someone else is looking at this one right now.';
/** The same from Contribute, where seeing an issue holds nothing: someone started it. */
export const STARTED_NOTE = 'Someone else is on this issue.';

/** The reasons offered after giving an issue back, in their order, and their words. */
export const GIVE_BACK_REASONS: { reason: IssueOutReason; text: string }[] = [
  { reason: 'TAKEN', text: 'Someone is already working on it' },
  { reason: 'FIXED', text: 'It is already fixed' },
  { reason: 'NOT_MY_PROJECT', text: 'Not a project for me' },
  { reason: 'TOO_HARD', text: 'Too hard for me' },
  { reason: 'UNCLEAR', text: 'The issue is not clear' },
  { reason: 'WRONG_MATCH', text: 'Wrong language or lesson' },
];

/** The two reasons a person can give for a skip without seeing the issue. */
export const SKIP_REASONS: { reason: IssueOutReason; text: string }[] = [
  { reason: 'TOO_HARD', text: 'Too hard for me' },
  { reason: 'NOT_INTERESTING', text: 'Not interesting to me' },
];

/**
 * The window's opening sentence, from the numbers of a night: "We read 2,707,100 open issues and kept 3,138 of them:
 * about 1 in 1,000." The share reads "about 1 in 1,000" while it is between 0.05% and 0.2%, else the percent itself.
 * Without numbers (not read yet) it says how issues are chosen without them.
 */
export function numbersLineOf(numbers: Pick<IssueNumbersFieldsFragment, 'read' | 'kept'> | null): string {
  const how = 'Our own rules look first, then two AI models, Jev and Claude.';
  const shareText = keptShareOf(numbers);
  if (!numbers || shareText === null) return `We read open issues and keep very few of them. ${how}`;
  return `We read ${count.format(numbers.read)} open issues and kept ${count.format(numbers.kept)} of them: ${shareText}. ${how}`;
}

/**
 * The share of issues read that were kept, in words: "about 1 in 1,000" while it is between 0.05% and 0.2%, else the
 * percent itself ("0.3%"). Null before anything was read. Every place that words the share uses it, so none disagree.
 */
export function keptShareOf(numbers: Pick<IssueNumbersFieldsFragment, 'read' | 'kept'> | null): string | null {
  if (!numbers || numbers.read <= 0) return null;
  const share = numbers.kept / numbers.read;
  return share >= 0.0005 && share <= 0.002
    ? 'about 1 in 1,000'
    : `${new Intl.NumberFormat('en-US', { maximumSignificantDigits: 2 }).format(share * 100)}%`;
}

/** The window's three reasons, in their order. */
export const WHY_HIDDEN_REASONS = [
  {
    id: 'cost',
    title: 'Finding them costs us a lot',
    text: 'Bots and unfair accounts copy an open list and use it to farm contributions.',
  },
  {
    id: 'promise',
    title: 'We made a promise to maintainers',
    text: 'We stop handing out a project’s issues at about 10 pull requests a month. Bots with the cheapest models send junk nobody reviewed to the same issues, and then we cannot keep it.',
  },
  {
    id: 'fair',
    title: 'It is fair to you',
    text: 'An issue you see is one you can really take, not one that ten people and bots are already racing for.',
  },
] as const;

/** The window's closing sentence, by the side: seeing an issue holds it on Learn, and holds nothing on Contribute. */
export const WHY_HIDDEN_CLOSING = {
  learn: `So you see the project and the real issue only when you ask for it. It is then held for you for ${HOLD_MINUTES} minutes while you decide. Seeing it costs no money, and it counts toward the full issues you can see in a day.`,
  contribute:
    'So you see the project and the real issue only when you ask for it. Seeing it costs no money, and it counts toward the full issues you can see in a day.',
} as const;

/** The words of a closed access, which the request to look again sits under. */
export const BAN_TEXT =
  'Your access to real issues on GitRanks is closed. If you think this is wrong, ask us to look again.';
