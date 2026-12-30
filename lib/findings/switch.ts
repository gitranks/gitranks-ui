import { findingsPagesEnv } from '@/lib/env';

const isOn = (name: string): boolean =>
  (findingsPagesEnv() ?? '')
    .split(',')
    .map((one) => one.trim())
    .includes(name);

/** Whether the findings' pages answer: `pages` is on the list in `FINDINGS_PAGES`. Unset, each address is a 404. */
export const findingsPagesOn = (): boolean => isOn('pages');

/**
 * Whether what lists the pages answers: the index, the text copies, the feed, the sitemap and their lines elsewhere.
 * `lists` is on the same list, and does nothing without `pages`.
 */
export const findingsListsOn = (): boolean => findingsPagesOn() && isOn('lists');
