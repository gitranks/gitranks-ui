/** The event a page sends when it changed what the bar shows (a build removed): the bar reads itself again. */
export const BUILD_BAR_CHANGED_EVENT = 'build:bar-changed';

/** Asks Build's bar on this page to read the person's bar again. */
export const askBuildBarAgain = () => window.dispatchEvent(new Event(BUILD_BAR_CHANGED_EVENT));
