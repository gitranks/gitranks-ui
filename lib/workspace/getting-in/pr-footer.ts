/** One line of a pull request's footer: its words, with the part that is a link on GitHub. */
type PrFooterLine = { before: string; link: string; after: string };

/**
 * The line that ends a pull request opened by a person's own agent, as GitHub shows it, for the band beside "Honest with
 * maintainers" on both landings: an example person and agent. The pull requests' own line is written elsewhere; this
 * copy is kept to its words by `pr-footer.spec.ts`.
 */
export const PR_FOOTER: readonly PrFooterLine[] = [
  {
    before: 'Found with GitRanks Contribute. Written with Claude Code and opened by @mira-dev from their own account.',
    link: '',
    after: '',
  },
  {
    before: 'Something off, or would you rather not get these? ',
    link: 'https://gitranks.com/contribute/maintainers',
    after: '',
  },
];

/** A footer line as a person reads it, its link as plain words. */
export const prFooterTextOf = ({ before, link, after }: PrFooterLine) => `${before}${link}${after}`;
