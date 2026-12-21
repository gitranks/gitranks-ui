import type { PullRequestChange } from './pull-request-page.types';

/**
 * Files to look at before sending: a lockfile, CI configuration or a binary file in the change. They do not stop the
 * send. Approve lists them before the diff, each with what to check, and the person may leave any of them out of the
 * pull request. Autopilot never sends such a change on its own.
 */

export type FlaggedFileKind = 'lockfile' | 'ci_config' | 'binary';

export type FlaggedFile = {
  path: string;
  kind: FlaggedFileKind;
  added: number;
  removed: number;
  /** A binary file's size in bytes; null for the rest, or when the patch does not say. */
  bytes: number | null;
};

/** The change's flagged files, and the paths the person left out of the pull request. */
export type FlaggedFiles = { files: FlaggedFile[]; leftOut: string[] };

const KINDS: readonly FlaggedFileKind[] = ['lockfile', 'ci_config', 'binary'];

export const FLAGGED_KIND_LABELS: Record<FlaggedFileKind, string> = {
  lockfile: 'Lockfile',
  ci_config: 'CI configuration',
  binary: 'Binary file',
};

const count = (value: unknown) => (typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : 0);

/** The API's answer as the page reads it; null when it is not one (an API without the read). */
export function flaggedFilesOf(raw: unknown): FlaggedFiles | null {
  const read = raw && typeof raw === 'object' ? (raw as { flaggedFiles?: unknown; leftOut?: unknown }) : null;
  if (!read || !Array.isArray(read.flaggedFiles)) return null;
  const files: FlaggedFile[] = [];
  for (const each of read.flaggedFiles) {
    const file = each && typeof each === 'object' ? (each as Record<string, unknown>) : null;
    if (!file || typeof file.path !== 'string' || !file.path) continue;
    if (!KINDS.includes(file.kind as FlaggedFileKind)) continue;
    files.push({
      path: file.path,
      kind: file.kind as FlaggedFileKind,
      added: count(file.added),
      removed: count(file.removed),
      bytes: typeof file.bytes === 'number' && file.bytes >= 0 ? file.bytes : null,
    });
  }
  const leftOut = Array.isArray(read.leftOut) ? read.leftOut.filter((path) => typeof path === 'string') : [];
  return { files, leftOut };
}

/** A size as people read it: "48 KB", "1.2 MB". */
export function sizeOf(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '')} MB`;
}

const lines = (n: number) => `${n.toLocaleString('en-US')} line${n === 1 ? ' was' : 's were'}`;

/** What to check in one file, worked out from the diff. */
export function flaggedWhyOf(file: Pick<FlaggedFile, 'kind' | 'removed'>): string {
  if (file.kind === 'lockfile') {
    return file.removed
      ? `${lines(file.removed)} removed, so other packages changed too. That usually happens when an agent installs packages to run the tests. If the issue doesn’t ask for a package change, leave it out or send it back.`
      : 'Your package manager writes this file. It should change only when the issue asks for a new or different package. No line was removed here, so no other package changed.';
  }
  if (file.kind === 'ci_config') {
    return 'This changes how the project’s own checks run, and maintainers look closely at that. Keep it only if the issue asks for it.';
  }
  return 'It can’t be shown as text, so nobody can review it line by line. Keep it only if the issue needs it, like a picture for the docs.';
}

/** The notice's heading and its one line under it. */
export function noticeHeadOf(n: number): { title: string; text: string } {
  return n === 1
    ? {
        title: 'Look at this file before you send',
        text: 'Agents often change a file like this by accident. If this one is a mistake, leave it out here, or send the whole change back to your agent to redo it.',
      }
    : {
        title: `Look at these ${n} files before you send`,
        text: 'Agents often change files like these by accident. Leave out any that are a mistake, or send the whole change back to your agent to redo it.',
      };
}

/** A file's name without its folders, as a sentence names it. */
export const fileNameOf = (path: string) => path.split('/').pop() || path;

const KIND_WORDS: Record<FlaggedFileKind, [string, string]> = {
  lockfile: ['a lockfile', 'lockfiles'],
  ci_config: ['a CI file', 'CI files'],
  binary: ['a binary file', 'binary files'],
};

const andList = (items: string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}` : (items[0] ?? '');

/** "a lockfile and 2 binary files": the kinds the files are, in a fixed order. */
export function kindsPhraseOf(files: Pick<FlaggedFile, 'kind'>[]): string {
  return andList(
    KINDS.flatMap((kind) => {
      const n = files.filter((file) => file.kind === kind).length;
      if (!n) return [];
      return [n === 1 ? KIND_WORDS[kind][0] : `${n} ${KIND_WORDS[kind][1]}`];
    }),
  );
}

/**
 * The Approve card's status while the change has flagged files: what is still to look at, what the person left out,
 * and, when autopilot held it, why it did not send it. Null with no flagged file.
 */
export function flaggedStatusOf(flagged: FlaggedFiles | null | undefined, held: boolean): string | null {
  if (!flagged?.files.length) return null;
  const out = flagged.files.filter((file) => flagged.leftOut.includes(file.path));
  const left = flagged.files.filter((file) => !flagged.leftOut.includes(file.path));
  const them = left.length === 1 ? 'it' : 'them';
  const parts: string[] = [];
  if (held) {
    parts.push(
      `Autopilot didn’t send this one. It ${left.length ? 'changes' : 'changed'} ${kindsPhraseOf(left.length ? left : flagged.files)}, and autopilot leaves those to you.`,
    );
  } else {
    parts.push('Nothing has reached GitHub yet.');
  }
  if (out.length) parts.push(`You left out ${andList(out.map((file) => fileNameOf(file.path)))}.`);
  if (!left.length) return parts.join(' ');
  if (!held && !out.length) {
    parts.push(`This change touches ${kindsPhraseOf(left)}: look at ${them} under The change before you send.`);
  } else if (out.length) {
    parts.push(`Look at the rest under The change, then send it or send it back.`);
  } else {
    parts.push(`Look at ${them} under The change, then send it or send it back.`);
  }
  return parts.join(' ');
}

/** The change's counts without the files left out: what the pull request will carry. */
export function changeWithoutOf(
  change: PullRequestChange,
  flagged: FlaggedFiles | null | undefined,
): PullRequestChange {
  const out = flagged?.files.filter((file) => flagged.leftOut.includes(file.path)) ?? [];
  if (!out.length) return change;
  const sum = (pick: (file: FlaggedFile) => number) => out.reduce((total, file) => total + pick(file), 0);
  return {
    ...change,
    files: Math.max(0, change.files - out.length),
    added: Math.max(0, change.added - sum((file) => file.added)),
    removed: Math.max(0, change.removed - sum((file) => file.removed)),
  };
}

/** The id of a file's place in the diff, which the notice's names lead to. */
export const fileAnchorOf = (path: string) => `file-${path.replace(/[^\w.-]/g, '-')}`;
