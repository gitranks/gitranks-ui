/**
 * Whether the reader closed the follow prompt in this browser: one entry in local storage for the whole site, no
 * cookie, sent nowhere. A browser that keeps no storage counts as closed, since a prompt that comes back after it was
 * closed is worse than none.
 */
export const FOLLOW_PROMPT_CLOSED_KEY = 'follow-prompt-closed';

export function isFollowPromptClosed(): boolean {
  try {
    return window.localStorage.getItem(FOLLOW_PROMPT_CLOSED_KEY) !== null;
  } catch {
    return true;
  }
}

export function closeFollowPrompt(): void {
  try {
    window.localStorage.setItem(FOLLOW_PROMPT_CLOSED_KEY, '1');
  } catch {
    // Nothing to keep it in: the prompt is gone from this page, and the next one draws none.
  }
}

/**
 * `isFollowPromptClosed` as the page is read, before the prompt is drawn: it marks `<html>`, and the prompt's own class
 * hides it, so a reader who closed it never sees it come and go.
 */
export const FOLLOW_PROMPT_CLOSED_SCRIPT = `(function(){var closed=true;try{closed=localStorage.getItem(${JSON.stringify(FOLLOW_PROMPT_CLOSED_KEY)})!==null}catch(e){}if(closed)document.documentElement.setAttribute('data-follow-prompt-closed','')})()`;
