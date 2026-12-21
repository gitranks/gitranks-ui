import type { PullRequestPage } from './pull-request-page.types';
import { count, dayAfter } from './pull-request-words';

/** The words of the two cards under the box: the change and the walkthrough. */

/** A card under the box: its words, its link, and whether it is drawn quiet (empty yet). */
export type CardWords = { text: string; link: boolean; quiet: boolean };

/** The card "The change". */
export function changeCardOf(page: Pick<PullRequestPage, 'change' | 'box'>): CardWords {
  const change = page.change;
  if (!change?.files) {
    return {
      text: page.box === 'DISCARDED' || page.box === 'STOPPED' ? 'No change.' : 'Not written yet.',
      link: false,
      quiet: true,
    };
  }
  // A side with nothing is left out: "1 file changed: 3 lines removed.", never "0 lines added".
  const lines = change.added
    ? `${count(change.added, 'line')} added${change.removed ? `, ${change.removed} removed` : ''}`
    : change.removed
      ? `${count(change.removed, 'line')} removed`
      : '';
  return {
    text: `${count(change.files, 'file')} changed${lines ? `: ${lines}` : ''}.`,
    link: true,
    quiet: false,
  };
}

/** The card "The walkthrough", for a Learn fix. */
export function walkthroughCardOf(page: Pick<PullRequestPage, 'walkthrough' | 'box' | 'number'>, now: Date): CardWords {
  const card = page.walkthrough;
  if (page.box === 'WRITING_WALKTHROUGH' || page.box === 'REWRITING_WALKTHROUGH') {
    return { text: 'Being written.', link: false, quiet: true };
  }
  if (!card?.questions) {
    const ended = page.box === 'DISCARDED' || page.box === 'STOPPED';
    return { text: ended ? 'No walkthrough.' : 'Written after the fix.', link: false, quiet: true };
  }
  if (card.passedAt) {
    const passed = `Passed${dayAfter(card.passedAt, now)}`;
    if (page.number === null) {
      return {
        text: `${passed}. Private until the pull request opens.`,
        link: true,
        quiet: false,
      };
    }
    const readers = card.readers ? ` ${count(card.readers, 'person', 'people')} read it.` : '';
    const shared = card.shared ? ' Your answers are shared.' : ' Your answers are not shared.';
    return { text: `${passed}.${readers}${shared}`, link: true, quiet: false };
  }
  if (card.answered) {
    return { text: `${card.answered} of ${count(card.questions, 'question')} answered.`, link: false, quiet: false };
  }
  return { text: `${count(card.questions, 'question')}, not started.`, link: false, quiet: false };
}
