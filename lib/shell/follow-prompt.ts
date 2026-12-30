import { followPromptsEnv } from '@/lib/env';

/**
 * The follow prompt: one line and one button under a page's content, to the Telegram channel that matches it. Each
 * placement is off until `FOLLOW_PROMPTS` names it.
 */

const CHANNELS = {
  gitranks: {
    url: 'https://t.me/gitranks',
    line: 'The week’s fastest-rising repositories and new numbers about open source, on Telegram.',
  },
  roleford: {
    url: 'https://t.me/roleford',
    line: 'Remote tech jobs that state their pay, every weekday morning on Telegram.',
  },
} as const;

const PLACEMENTS = {
  repo_page: CHANNELS.gitranks,
  ranking_page: CHANNELS.gitranks,
  interview_guide: CHANNELS.roleford,
} as const;

export type FollowPromptPlacement = keyof typeof PLACEMENTS;

/** What a prompt says and where its button goes. */
export type FollowPromptContent = { line: string; url: string };

/**
 * An invite link's code: at least one letter, since `t.me/+<digits>` is a person's phone number, and no short word, which
 * is a slip of the keyboard.
 */
const INVITE_CODE = /^(?=.*[A-Za-z])[A-Za-z0-9_-]{10,32}$/;

const isPlacement = (name: string): name is FollowPromptPlacement => Object.hasOwn(PLACEMENTS, name);

/**
 * The prompts `value` turns on: a comma-separated list of placements, each alone (the channel's public address) or as
 * `<placement>:<code>`, the code of an invite link made for it. An entry of another shape turns nothing on, and one
 * whose code is not read keeps its placement off whatever else the list says of it; of a placement named twice the
 * first counts.
 */
export function followPromptsOf(
  value: string | undefined,
): Partial<Record<FollowPromptPlacement, FollowPromptContent>> {
  const prompts: Partial<Record<FollowPromptPlacement, FollowPromptContent>> = {};
  const off = new Set<FollowPromptPlacement>();
  for (const entry of (value ?? '').split(',')) {
    const [name, code, ...rest] = entry.trim().split(':');
    if (!isPlacement(name)) continue;
    const { line, url } = PLACEMENTS[name];
    if (rest.length > 0 || (code !== undefined && !INVITE_CODE.test(code))) off.add(name);
    else prompts[name] ??= { line, url: code === undefined ? url : `https://t.me/+${code}` };
  }
  for (const name of off) delete prompts[name];
  return prompts;
}

/** Whether any page draws a prompt: the privacy policy names what closing one keeps only then. */
export const hasFollowPrompts = (): boolean => Object.keys(followPromptsOf(followPromptsEnv())).length > 0;

/** The prompt of a placement; null while it is off. */
export const followPromptOf = (placement: FollowPromptPlacement): FollowPromptContent | null =>
  followPromptsOf(followPromptsEnv())[placement] ?? null;
