/**
 * Contribute's landing in words: the head with the plugin's install, the hosted agent, the steps, the defaults, the band
 * and the footer it quotes.
 * The page (`landing.tsx`) and its Markdown copy (`landing-doc.ts`) both read them, so the two say the same. The proof
 * (the top card and "Merged through GitRanks") is live data and is not here.
 */

/** The page's title in search results. */
export const LANDING_SEARCH_TITLE = 'GitRanks Contribute: fix real open-source issues with the AI you already pay for';

export const LANDING_HERO = {
  title: 'Fix real open-source issues with the AI you already pay for',
  lead: 'We find issues maintainers want solved and match them to what you know. Your own agent makes the fix on your computer and opens the pull request from your GitHub account, after you say yes.',
  terms: 'Free to use. Nothing reaches GitHub without your OK. Leave any time.',
};

/** The head's install: the plugin, in the tool a person already has. */
export const LANDING_INSTALL = {
  title: 'Add GitRanks to your agent',
  /** Under it, for a person with no agent of their own: the way to the hosted one. */
  noAgent: 'No coding agent?',
  hosted: 'GitRanks can run one for you',
};

/** The hosted agent, the second and smaller way: what it is, and four facts, label then value. */
export const LANDING_HOSTED = {
  title: 'No coding agent? GitRanks can run one for you',
  text: 'Best if your Claude plan has API credits that expire unused. We pick an issue, run Claude in a hosted sandbox, and bring you a tested change. You review it on GitRanks, and once you approve it we open the pull request in your name. You never touch a terminal.',
  action: 'Set up the hosted agent',
  facts: [
    { label: 'You bring', value: 'A Claude API key with its own spend limit' },
    { label: 'It spends', value: 'Your API credits, up to the caps you set' },
    { label: 'The pace', value: 'Spread across your billing cycle' },
    { label: 'Setup', value: 'One step, about two minutes' },
  ],
} as const;

export const LANDING_STEPS_TITLE = 'From an issue to a merged pull request';

/** The four steps, named like the stages of a pull request: `who` is the short label beside the step's number. */
export const LANDING_STEPS: readonly { who: string; title: string; text: string }[] = [
  {
    who: 'we pick',
    title: 'An issue worth your time',
    text: 'From active projects that want the issue solved, ranked by your languages. You see the full issue before you decide.',
  },
  {
    who: 'fix',
    title: 'Your agent writes the change',
    text: 'It reads the thread and the project, makes the fix on your computer and runs the tests. Nothing reaches GitHub yet.',
  },
  {
    who: 'approve',
    title: 'You say yes',
    text: 'Your agent shows you the result and asks. Say yes, say what to change, or drop it. After your yes, it opens the pull request from your GitHub account.',
  },
  {
    who: 'review',
    title: 'Maintainers answer',
    text: 'Say "gitranks" again, and your agent shows what your pull requests need: a review, a failing check, a conflict. It helps you with each one until the merge.',
  },
];

/** "01 · we pick": a step's label on the page. */
export const landingStepLabelOf = (index: number, who: string) => `${String(index + 1).padStart(2, '0')} · ${who}`;

export const LANDING_DEFAULTS_HEAD = {
  title: 'Everything is set for you, and all of it is yours to change',
  text: "You start with sensible defaults, so there's nothing to configure before your first issue. Settings has every one of these.",
};

/** What is set for a new person, six of them, in two rows of three. */
export const LANDING_DEFAULTS: readonly { title: string; text: string }[] = [
  {
    title: 'What you work on',
    text: "Every kind of issue at first: bugs, docs, tests, features. Your profile's languages rank first. Narrow by language or repo whenever you like.",
  },
  {
    title: 'Spend limits',
    text: "On your Claude key: monthly, weekly, daily and per-attempt caps, starting from your plan's allowance.",
  },
  {
    title: 'Pacing',
    text: 'The hosted agent spreads its attempts across your billing cycle, so the credits last until they renew. Speed it up or pause any time.',
  },
  { title: 'The hosted agent', text: 'Which models it uses and how large a pull request may get.' },
  {
    title: 'Your yes',
    text: 'Every pull request waits for it. Autopilot, for the hosted agent alone, opens about a month after launch, and only if you turn it on.',
  },
  {
    title: 'Leaving',
    text: 'Remove your key, disconnect your agent, revoke GitHub access, or delete your data. Your merged PRs stay yours.',
  },
];

/** "Honest with maintainers": what Contribute promises the projects it sends pull requests to. */
export const LANDING_BAND_TEXT =
  "Every pull request says which AI agent wrote the fix and who opened it, unless the project forbids such a line. We stop handing out a project's issues once about 10 pull requests were opened there in 30 days, follow each project's rules on AI, and stay out of projects that ask us to.";

/** One line of a pull request's footer: its words, with the part that is a link on GitHub. */
export type PrFooterLine = { before: string; link: string; after: string };

/**
 * The line that ends a pull request opened by a person's own agent, as GitHub shows it, for the band beside "Honest with
 * maintainers": an example person and agent. The pull requests' own line is written elsewhere; this copy is kept to its
 * words by `landing-copy.spec.ts`.
 */
export const LANDING_PR_FOOTER: readonly PrFooterLine[] = [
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
