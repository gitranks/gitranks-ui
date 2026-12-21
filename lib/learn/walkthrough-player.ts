import type { LearnQuestion, LearnVerdict } from '@/lib/course-kit/learn-question';

/**
 * A walkthrough question as the player's answer part takes it: one answer is "Pick one", several "Pick all that
 * apply". With `keyed`, the options carry their key and the page grades a pick itself (the public walkthrough);
 * without, a pick is sent and the call grades it (the fixer's run). The options keep the API's order: the page never
 * shuffles them, so a person's answers page reads in the order they were asked.
 */
export function playerQuestionOf(
  question: {
    id: string;
    multi: boolean;
    prompt: string;
    options: readonly { text: string; right?: boolean; why?: string }[];
  },
  keyed: boolean,
): LearnQuestion {
  return {
    id: question.id,
    type: question.multi ? 'PICK_ALL' : 'PICK_ONE',
    prompt: question.prompt,
    example: null,
    visual: null,
    content: {
      options: question.options.map((option) =>
        keyed ? { text: option.text, right: option.right === true, why: option.why ?? '' } : { text: option.text },
      ),
    },
    codes: [],
  };
}

/** The ids of the options a pick names, as the run's call takes them: the pick is one index, or several. */
export function pickedIdsOf(options: readonly { id: string }[], picked: unknown): string[] {
  const indexes = Array.isArray(picked) ? picked : [picked];
  return indexes.flatMap((index) => (typeof index === 'number' && options[index] ? [options[index].id] : []));
}

/** A reason of the call: an option's id, whether that option is right, and why. */
export type WalkthroughWhy = { optionId: string; correct: boolean; why: string };

/**
 * The call's verdict on a pick, as the answer part shows it. Right: why the picked options are right. Wrong: why the
 * wrong picks are wrong, and those crossed out (none when every pick was right but one was missed), so the person
 * picks again.
 */
export function callVerdictOf(
  options: readonly { id: string }[],
  picked: readonly string[],
  correct: boolean,
  whys: readonly WalkthroughWhy[],
): LearnVerdict {
  const byId = new Map(whys.map((line) => [line.optionId, line]));
  const said = (ids: readonly string[]) =>
    [...new Set(ids.map((id) => byId.get(id)?.why ?? '').filter((text) => text.trim()))].join(' ') || null;
  if (correct) return { right: true, why: said(picked.filter((id) => byId.get(id)?.correct !== false)), wrong: [] };
  const wrongIds = picked.filter((id) => byId.get(id)?.correct === false);
  const named = wrongIds.length ? wrongIds : whys.length ? [] : picked;
  const wrong = named.map((id) => options.findIndex((option) => option.id === id)).filter((index) => index >= 0);
  return { right: false, why: said(named), wrong };
}
