/** The longest title a results page shows whole. */
export const RESULT_TITLE_MAX = 60;

/** What the root layout adds to a plain title. */
const SITE_ENDING = ' | GitRanks';

/** A title as a page's metadata takes it: with the site's name after it only where both are shown whole. */
export const resultTitleOf = (title: string): string | { absolute: string } =>
  title.length + SITE_ENDING.length <= RESULT_TITLE_MAX ? title : { absolute: title };
