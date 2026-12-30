/** Set once the question after a first sign-in was answered, either way: this browser is not asked again. */
const ANSWERED_KEY = 'newsletter_answered_v1';

/** With storage off, nothing could be kept: counted as answered, so the question is never asked again and again. */
export function hasAnswered(): boolean {
  try {
    return window.localStorage.getItem(ANSWERED_KEY) !== null;
  } catch {
    return true;
  }
}

export function keepAnswered(): void {
  try {
    window.localStorage.setItem(ANSWERED_KEY, '1');
  } catch {
    // Storage is off: the question was not asked (`hasAnswered`).
  }
}
