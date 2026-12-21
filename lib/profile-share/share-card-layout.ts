import { type ShareCardCount, type ShareCardFact, shareCardFactText } from './share-card';

/*
 * The type's steps. The picture is drawn without measuring its text, so widths are estimated from Inter's bold
 * letters.
 */

/** Inter Bold's advance widths, in ems, of the letters that differ most from the rest. */
const NARROW = 0.3;
const WIDTHS: Record<string, number> = {
  ' ': 0.26,
  f: 0.4,
  m: 0.9,
  r: 0.41,
  t: 0.37,
  w: 0.8,
  M: 0.88,
  W: 0.98,
  '#': 0.66,
  '%': 0.86,
};

/** Estimates run this much wide, so a line that is estimated to fit does. */
const MARGIN = 1.05;

/** A line's estimated width at a size. */
export function textWidthOf(text: string, size: number): number {
  let ems = 0;
  for (const letter of text) {
    if (letter in WIDTHS) ems += WIDTHS[letter];
    else if ("ijlI.,·:;'’".includes(letter)) ems += NARROW;
    else if (/[0-9]/.test(letter)) ems += 0.63;
    else if (letter !== letter.toLowerCase()) ems += 0.72;
    else ems += 0.6;
  }
  return ems * size * MARGIN;
}

/** The login's steps, largest first: the avatar, the gap and the login. */
const IDENTITY_STEPS = [
  { size: 40, avatar: 76, gap: 20 },
  { size: 30, avatar: 76, gap: 20 },
  { size: 24, avatar: 56, gap: 16 },
] as const;

/**
 * The login's type: the largest step whose avatar and login stay inside the centre square, by estimated width; the
 * smallest when none does (a login is never wrapped or cut).
 */
export function shareCardIdentityOf(login: string): { size: number; avatar: number; gap: number } {
  return (
    IDENTITY_STEPS.find(({ size, avatar, gap }) => avatar + gap + textWidthOf(login, size) <= SHARE_CARD_SAFE_WIDTH) ??
    IDENTITY_STEPS[IDENTITY_STEPS.length - 1]
  );
}

/** The widest the lead's words may be: the centre square, inside its margins. */
export const SHARE_CARD_WORDS_WIDTH = 624;

/** The lead's words: 44px on one line, else 36px on up to two lines. */
export const shareCardWordsSize = (words: string) => (textWidthOf(words, 44) <= SHARE_CARD_WORDS_WIDTH ? 44 : 36);

/** The width inside the picture's side margins. */
export const SHARE_CARD_INNER_WIDTH = 1200 - 2 * 72;

/**
 * The second line: the fact and its list's size at 26px, else at 24px; when neither fits the picture's width, the fact
 * alone at 24px, so it stays on one line.
 */
export function shareCardSecondOf(fact: ShareCardFact): { size: number; withListSize: boolean } {
  const full = `${shareCardFactText(fact)} · ${fact.size}`;
  if (textWidthOf(full, 26) <= SHARE_CARD_INNER_WIDTH) return { size: 26, withListSize: true };
  if (textWidthOf(full, 24) <= SHARE_CARD_INNER_WIDTH) return { size: 24, withListSize: true };
  return { size: 24, withListSize: false };
}

/** The centre square every crop keeps: the avatar, the login and the lead stay inside it. */
export const SHARE_CARD_SAFE_WIDTH = 630;

/** JetBrains Mono's advance, in ems: every letter is as wide. */
const MONO_ADVANCE = 0.6;

/** Inter SemiBold runs this much narrower than the bold estimate, its margin included. */
const SEMIBOLD = 0.92;

/** The figures' sizes, largest first: a row that would not fit the centre square steps down, never wraps. */
const FIGURE_SIZES = [84, 72, 64, 56, 48, 40] as const;

/** The label under a figure, in Inter SemiBold. */
const FIGURE_LABEL_SIZE = 28;

/** The numbers card's row at a figure size: each column as wide as its figure or its label, the gaps between. */
export function shareCardFiguresWidthOf(counts: ShareCardCount[], size: number, gap: number): number {
  const columns = counts.map(({ value, label }) =>
    Math.max(value.length * MONO_ADVANCE * size, textWidthOf(label, FIGURE_LABEL_SIZE) * SEMIBOLD),
  );
  return columns.reduce((sum, column) => sum + column, 0) + gap * (counts.length - 1);
}

/**
 * The numbers card's figures: one count at 140px; two 56 apart, three 40 apart, at 84px, or smaller in steps when the
 * row would be wider than the centre square.
 */
export function shareCardFiguresOf(counts: ShareCardCount[]): { size: number; gap: number } {
  if (counts.length === 1) return { size: 140, gap: 0 };
  const gap = counts.length === 3 ? 40 : 56;
  const size =
    FIGURE_SIZES.find((step) => shareCardFiguresWidthOf(counts, step, gap) <= SHARE_CARD_SAFE_WIDTH) ??
    FIGURE_SIZES[FIGURE_SIZES.length - 1];
  return { size, gap };
}

/** The address's size: smaller with a long login. */
export const shareCardAddressSize = (login: string) => (login.length > 28 ? 18 : 22);
