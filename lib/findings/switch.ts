import { findingsPagesEnv } from '@/lib/env';

/** Whether the findings' pages answer: `pages` is on the list in `FINDINGS_PAGES`. Unset, each address is a 404. */
export const findingsPagesOn = (): boolean =>
  (findingsPagesEnv() ?? '')
    .split(',')
    .map((name) => name.trim())
    .includes('pages');
