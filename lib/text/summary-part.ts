import type { Route } from 'next';

/** Text, or a link whose `title` names the ranking it leads to. */
export type SummaryPart = string | { text: string; href: Route; title?: string };
