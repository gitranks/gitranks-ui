export const TITLE = 'text-2xl font-semibold tracking-tight text-balance md:text-[32px] md:leading-tight';

export const OPTIONAL = <span className="font-normal text-muted-foreground">optional</span>;

export const toggled = <T,>(set: Set<T>, value: T, on: boolean) => {
  const next = new Set(set);
  if (on) next.add(value);
  else next.delete(value);
  return next;
};

/** Moves focus to the first field a check refused, in the form's order. */
export const focusFirst = (ids: (string | false)[]) => {
  const first = ids.find((value): value is string => !!value);
  if (first) document.getElementById(first)?.focus();
};
