/*
 * Word helpers the whole site shares: a count with its noun, a sentence's ends, text on one line, a literal inside a
 * regular expression. Each holds one behaviour for every input, of any type: helpers that differ in any output, even
 * for a value outside their declared types, keep their own names.
 */

const EN_US = new Intl.NumberFormat('en-US');

/**
 * "1 star", "1,234 stars": the count by `toLocaleString('en-US')` and the noun's form for it. A count that is not a
 * number is written by its own `toLocaleString` (a string as it is); null and undefined throw.
 */
export const pluralToLocale = (count: number, one: string, many: string) =>
  `${count.toLocaleString('en-US')} ${count === 1 ? one : many}`;

/** `pluralToLocale`, with `many` as `one` + "s" when it is not given. */
export const pluralToLocaleOrS = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString('en-US')} ${count === 1 ? one : many}`;

/**
 * "1 star", "1,234 stars": the count by `Intl.NumberFormat('en-US')` and the noun's form for it. A count that is not a
 * number is converted to one first (null is 0, "1234" is 1,234, undefined is NaN).
 */
export const pluralIntl = (count: number, one: string, many: string) =>
  `${EN_US.format(count)} ${count === 1 ? one : many}`;

/** "1 star", "1234 stars": the count as it is and the noun's form for it. */
export const pluralRaw = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** `pluralRaw`, with `many` as `one` + "s" when it is not given. */
export const pluralRawOrS = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

/** The text with its first character in upper case; an empty text as it is. */
export const upperFirst = (text: string) => (text ? `${text[0].toUpperCase()}${text.slice(1)}` : text);

/** The text trimmed, with a full stop unless it ends in `.`, `!`, `?` or `…`; an empty or blank text is ".". */
export const endSentence = (text: string) => {
  const trimmed = text.trim();
  return /[.!?…]$/.test(trimmed) ? trimmed : `${trimmed}.`;
};

/** The text on one line: each run of whitespace one space, trimmed. Anything but a string throws. */
export const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();

/** `oneLine`, with null and undefined as "". */
export const oneLineOrEmpty = (text: string | null | undefined) => (text ?? '').replace(/\s+/g, ' ').trim();

/** The text on one line, with a full stop unless it ends in `.`, `!`, `?` or `:`; an empty line stays empty. */
export const lineSentence = (text: string | null | undefined) => {
  const line = oneLineOrEmpty(text);
  return !line || /[.!?:]$/.test(line) ? line : `${line}.`;
};

/**
 * The text as plain words on one line of Markdown: each run of whitespace one space, none of the characters that would
 * end or escape a link, start an autolink or open code, trimmed.
 */
export const linkSafeLine = (text: string): string =>
  text
    .replace(/\s+/g, ' ')
    .replace(/[[\]\\<>`]/g, '')
    .trim();

/** The text as a literal inside a regular expression: every character with a meaning there escaped. */
export const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
