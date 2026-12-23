/*
 * The research's note on a plan, as its page shows it: whole when it is short, else its first sentences with the rest
 * under "Read more". Pure.
 */

/** The longest note the page shows whole: a longer one pushes the first round off a phone's first screen. */
const NOTE_WHOLE_MAX = 400;
/** The most of a long note that stays in sight. */
const NOTE_LEAD_MAX = 200;

/** A note in two parts: what is in sight, and what is folded (null when nothing is); null for a plan with no note. */
export function planNotePartsOf(notes: string | null | undefined): { lead: string; rest: string | null } | null {
  const note = notes?.trim();
  if (!note) return null;
  if (note.length <= NOTE_WHOLE_MAX) return { lead: note, rest: null };
  const [first, ...others] = note.split(/(?<=[.!?])\s+(?=\p{Lu})/u);
  let lead = first;
  while (others.length && lead.length + 1 + others[0].length <= NOTE_LEAD_MAX) lead += ` ${others.shift()}`;
  return { lead, rest: others.join(' ') || null };
}
