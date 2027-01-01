/**
 * The day the Privacy policy last changed (YYYY-MM-DD), its Interviews parts aside: the GitRanks Interviews section and
 * its lines in "How long we keep it" and "Removing your data".
 */
export const PRIVACY_UPDATED = '2027-01-01';

/** The last day the site used Google Analytics, as the policy names it: the day the change went live. */
export const GOOGLE_ANALYTICS_UNTIL = '30 December 2026';

/**
 * The day the policy last changed for a site that offers the weekly email: its section and its words under "Cookies"
 * show from then. Set it on the day the email is first offered, and never earlier than `PRIVACY_UPDATED`.
 */
export const NEWSLETTER_PRIVACY_UPDATED = '2027-01-01';

/**
 * The day the Interviews parts of the policy first show (YYYY-MM-DD). Set it on the day Interviews opens to everyone; a
 * spec fails while it is open without one.
 */
export const INTERVIEWS_PRIVACY_UPDATED: string | null = '2026-11-28';

/**
 * The policy's "Last updated" day: `PRIVACY_UPDATED`, or the day the Interviews section first showed when it shows and
 * that day is later. Days in YYYY-MM-DD compare as strings.
 */
export function privacyUpdated(
  interviewsShown: boolean,
  policy: string = PRIVACY_UPDATED,
  interviews: string | null = INTERVIEWS_PRIVACY_UPDATED,
): string {
  return interviewsShown && interviews && interviews > policy ? interviews : policy;
}
