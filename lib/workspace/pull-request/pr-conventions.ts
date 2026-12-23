import type {
  ContributeAttemptPrFixesFieldsFragment,
  ContributePrFixFieldsFragment,
  ContributeRepoConventionsFieldsFragment,
} from '@/lib/workspace/graphql/attempt.generated';

/**
 * What a repo asks of a pull request, as the API reads it from the repo's config, checks and merged PRs, and the
 * checks the PR form runs on the title as the user types. The title check matches the API's own, so a title the form
 * lets through is never refused at Submit.
 */

/** The repo's rule for a title. */
export type ContributeTitleRule = NonNullable<ContributeRepoConventionsFieldsFragment['title']>;

/** What each fix does, in a few words. */
export const PR_FIX_WORDS: Record<ContributePrFixFieldsFragment['kind'], string> = {
  LINK: 'Linking the changelog line to the pull request',
  CHANGELOG: 'Fixing the changelog line',
  TITLE: 'Retitling the pull request',
  BODY: 'Updating the description',
  SIGN_OFF: 'Signing off the commits',
  CO_AUTHOR: 'Adding the co-author line',
};

/** The fields the attempt carries for them, read beside its review. */
export type ContributeConventionsFields = {
  conventions?: ContributeRepoConventionsFieldsFragment | null;
} & Partial<Omit<ContributeAttemptPrFixesFieldsFragment, '__typename'>>;

/** `type(scope)!: subject`; the scope may be empty (`docs(): …`). */
const CONVENTIONAL = /^([A-Za-z][\w-]*)(?:\(([^()\r\n]*)\))?!?: \S.*$/;

/** How many of a rule's types or scopes a line names. */
const NAMED_MAX = 8;
const quoted = (items: readonly string[]) => {
  const named = items.slice(0, NAMED_MAX).map((item) => `“${item}”`);
  return named.join(', ') + (items.length > NAMED_MAX ? ` and ${items.length - NAMED_MAX} more` : '');
};

function partsProblemOf(type: string, scope: string | undefined, rule: ContributeTitleRule): string | null {
  if (rule.types && !rule.types.includes(type))
    return `“${type}” is not one of this project’s types: ${quoted(rule.types)}.`;
  const scopes = (scope ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  if (rule.requireScope && !scopes.length)
    return `This project wants a scope in the title, like “${type}(scope): short summary”.`;
  const unknown = rule.scopes ? scopes.filter((item) => !rule.scopes?.includes(item)) : [];
  if (unknown.length && rule.scopes)
    return `“${unknown[0]}” is not one of this project’s scopes: ${quoted(rule.scopes)}.`;
  return null;
}

/** Only `https:` links from the repo's data. */
export const httpsOnly = (url: string | null | undefined): string | null =>
  url && /^https:\/\//i.test(url) ? url : null;

/** Why `title` fails `rule`, in words; null when it passes or there is no rule. */
export function titleProblemOf(title: string, rule: ContributeTitleRule | null | undefined): string | null {
  if (!rule) return null;
  const trimmed = title.trim();
  // The repo's own form is never run here: a stranger's regex can backtrack for seconds on a failing title. The API
  // never treats it as a rule it checks either; the repo's own action checks it on the pull request.
  if (rule.pattern) return null;
  const match = trimmed.match(CONVENTIONAL);
  if (!match) {
    const type = !rule.types || rule.types.includes('fix') ? 'fix' : rule.types[0];
    return `This project wants a title like “${type}${rule.requireScope ? '(scope)' : ''}: short summary”.`;
  }
  return partsProblemOf(match[1], match[2], rule);
}

/**
 * One leading WIP, draft or "do not merge" mark: `[WIP]`, `(draft)`, `WIP:`, `DNM - `, as the API reads it. A dash counts
 * only with spaces around it: `Draft-js: fix selection` and `WIP-limit: cap` are titles, not marks.
 */
const DRAFT_MARK =
  /^\s*(?:[[(](?:wip|draft|do[\s-]*not[\s-]*merge|dnm)[\])](?:\s*:|\s+[-–](?=\s))?|(?:wip|draft|dnm|do\s+not\s+merge)(?:\s*:|\s+[-–](?=\s)))\s*/i;

export const hasDraftMark = (title: string): boolean => DRAFT_MARK.test(title);

/**
 * The title without its leading WIP, draft and "do not merge" marks (each, however many, behind a `[tag]` too): what
 * the API checks and sends.
 */
export function withoutDraftMarks(title: string): string {
  const trimmed = title.trim();
  const tag = trimmed.match(/^\[[^\]]{1,20}\]\s+/)?.[0];
  if (tag && !hasDraftMark(tag) && hasDraftMark(trimmed.slice(tag.length))) {
    return `${tag.trim()} ${withoutDraftMarks(trimmed.slice(tag.length))}`;
  }
  let rest = trimmed;
  for (let match = rest.match(DRAFT_MARK); match; match = rest.match(DRAFT_MARK)) rest = rest.slice(match[0].length);
  return rest.trim();
}

/** The added lines of a changelog file in the patch: what the PR adds to the repo's changelog. */
export function changelogLinesOf(patch: string | null | undefined, path: string | null | undefined): string[] {
  if (!patch) return [];
  const changelog =
    /(^|\/)(CHANGELOG|CHANGES|HISTORY)\.md$|^\.changeset\/[^/]+\.md$|^(changelog\.d|newsfragments|\.changes)\//i;
  const lines: string[] = [];
  let inFile = false;
  for (const line of patch.split('\n')) {
    if (line.startsWith('diff --git ')) {
      const file = line.match(/ b\/(.+)$/)?.[1] ?? '';
      // The repo's own place when it is known (a folder's path ends in `/`), else any changelog-like file.
      inFile = path ? (path.endsWith('/') ? file.startsWith(path) : file === path) : changelog.test(file);
    } else if (inFile && line.startsWith('+') && !line.startsWith('+++') && line.slice(1).trim()) {
      lines.push(line.slice(1));
    }
  }
  return lines;
}

/**
 * The line to show of what the change adds to the changelog: a list item or a sentence, never a changeset's
 * frontmatter (`---`, `"pkg": patch`) or a heading (`### Fixed`).
 */
export function entryLineOf(lines: readonly string[]): string | null {
  let frontmatter = false;
  const kept: string[] = [];
  for (const line of lines) {
    if (line.trim() === '---') {
      frontmatter = !frontmatter;
      continue;
    }
    if (!frontmatter && !/^\s*#/.test(line)) kept.push(line);
  }
  return kept.find((line) => /^\s*[-*+]\s/.test(line)) ?? kept[0] ?? null;
}

/** The PR number and URL placeholders the agent writes in the changelog line; filled in once the PR opens. */
export const fillPlaceholders = (line: string): string =>
  line.replaceAll('{{PR_NUMBER}}', '<number>').replaceAll('{{PR_URL}}', '<pull request URL>');
