/*
 * Word helpers the whole site shares: a count with its noun, a sentence's ends, text on one line, a literal inside a
 * regular expression. Each holds one behaviour; a helper that differs in any output keeps its own name.
 */

/** "1 star", "1,234 stars": the count with en-US digit grouping and the noun's form for it (`many` is `one` + "s"). */
export const pluralGrouped = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString('en-US')} ${count === 1 ? one : many}`;

/** "1 star", "1234 stars": the count as it is and the noun's form for it (`many` is `one` + "s"). */
export const pluralUngrouped = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

/** The text with its first character in upper case; an empty text as it is. */
export const upperFirst = (text: string) => (text ? `${text[0].toUpperCase()}${text.slice(1)}` : text);

/** The text trimmed, with a full stop unless it ends in `.`, `!`, `?` or `…`; an empty or blank text is ".". */
export const endSentence = (text: string) => {
  const trimmed = text.trim();
  return /[.!?…]$/.test(trimmed) ? trimmed : `${trimmed}.`;
};

/** The text on one line: each run of whitespace one space, trimmed. Null and undefined are "". */
export const oneLine = (text: string | null | undefined) => (text ?? '').replace(/\s+/g, ' ').trim();

/** The text on one line, with a full stop unless it ends in `.`, `!`, `?` or `:`; an empty line stays empty. */
export const lineSentence = (text: string | null | undefined) => {
  const line = oneLine(text);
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
