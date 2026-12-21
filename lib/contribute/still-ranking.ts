/**
 * For how long the wait looks again while the first picks are ranked, before it stops: ten minutes, well past the few
 * minutes the words promise, so "this page fills in by itself" holds while the person leaves it open.
 */
const RANKING_WAIT_MINUTES = 10;
export const RANKING_REFRESH_FOR_SECONDS = RANKING_WAIT_MINUTES * 60;

/** One tick of the wait: read the page again, or stop once the round has run `forSeconds`. */
export const rankingTickOf = (startedAt: number, now: number, forSeconds = RANKING_REFRESH_FOR_SECONDS) =>
  now - startedAt >= forSeconds * 1000 ? 'stop' : 'refresh';
