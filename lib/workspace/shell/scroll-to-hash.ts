/** Scrolls the page to the element the URL's `#section` names, when it is on the page. */
export function scrollToHash(): void {
  // The section ids are plain ASCII, so the hash needs no decoding (which throws on a stray `%`).
  const id = window.location.hash.slice(1);
  if (id) document.getElementById(id)?.scrollIntoView();
}
