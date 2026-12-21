const compact = [1, 2].map(
  (digits) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: digits }),
);

const full = new Intl.NumberFormat('en-US');

/** 1.7M by default; `precise` keeps two decimals (1.67M) where the digits are the point. */
export const formatCompact = (value?: number | null, precise = false) =>
  typeof value === 'number' ? compact[precise ? 1 : 0].format(value) : '';

export const formatFull = (value?: number | null) => (typeof value === 'number' ? full.format(value) : '');
