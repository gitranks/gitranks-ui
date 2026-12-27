import type { Route } from 'next';

import { CONTACT_EMAIL } from '@/lib/legal';
import { CONTRIBUTE_RULES_PATH } from '@/lib/workspace/fair-use/fair-use';
import { AUTOPILOT_UNLOCK_AT } from '@/lib/workspace/format';
import { MAINTAINERS_PATH, MCP_DOCS_PATH, WORKSPACE_PATHS } from '@/lib/workspace/paths';

/** A question, its answer, and where to read more. The id is its anchor on the questions page. */
export type FaqEntry = { id: string; question: string; answer: string; more?: { href: Route; label: string } };

export type FaqGroup = { id: string; title: string; entries: FaqEntry[] };

/** Autopilot's launch line, as Settings says it (manual-vs-autopilot, agreed 2026-11-03). */
export const AUTOPILOT_LAUNCH_LINE =
  'Autopilot opens about a month after launch. Until then every pull request waits for your review, and your record keeps counting.';

const CHANGES: FaqEntry = {
  id: 'changes',
  question: 'Will Contribute change?',
  answer: `Yes, as we learn from it. It is free, its limits may change, and every pull request waits for your yes while autopilot is off. We read how every pull request turns out, to tune what we pick and how the agent works. Tell us what to fix at ${CONTACT_EMAIL}.`,
};

const COST: FaqEntry = {
  id: 'cost',
  question: 'Does it cost anything?',
  answer:
    "GitRanks is free. With your Claude key, the agent spends your API credits and stops at the caps you set. Give the key a workspace of its own with a spend limit, and keep auto-reload off: it can charge your card even while your plan's credits remain. With your own agent, nothing is spent through us.",
};

const GITHUB: FaqEntry = {
  id: 'github',
  question: 'What can you do on my GitHub account?',
  answer:
    'With your own agent, nothing: signing in shares your public profile and email only, and your agent opens the pull request itself, with the GitHub access it has on your computer. With the hosted agent (and our plugin before version 1.0), we ask for access only after your first submit, and only public_repo: fork a repo and keep the fork in step, push a branch to it, open the PR, and post the replies you approve (resolving their threads, or as a PR comment where a thread reply is refused). When you ask on GitRanks, we edit the PR title and text, fix its changelog or sign off its commits; for a proof you approve, we commit its screenshots to a branch in your fork, add it to the PR text and ask the review bot to check again. Nothing on private repos, never workflow files. Revoke it any time.',
};

const BILL: FaqEntry = {
  id: 'bill',
  question: 'Do you see my Claude bill or my code?',
  answer:
    'No. Your key is encrypted and used only for your attempts. Your own agent works on your computer. Before a pull request it tells us the names of the changed files, how many lines changed and which tests ran, never the code. Our plugin before version 1.0 also sends the patch.',
};

const NOT_GOOD: FaqEntry = {
  id: 'not-good',
  question: "What if a fix isn't good?",
  answer: 'Say no, or say what to change. Nothing reaches the maintainers until you say yes.',
};

const FAIR: FaqEntry = {
  id: 'fair',
  question: 'Is it fair to maintainers?',
  answer:
    'We stop handing out a repo’s issues once about 10 PRs were opened there through GitRanks in 30 days, and take a repo out of the shared pool for 90 days after two misses there within 90 days: a PR no one answers for 30 days, or one closed as wrong, low quality or harshly. Every PR says which AI agent wrote it, unless the repo forbids such a line. Maintainers can opt their repo out.',
  more: { href: MAINTAINERS_PATH as Route, label: 'The rules for maintainers' },
};

/** How many issues a person sees in full a day, in the FAQ's words: `your` for them, `their` for their agent. */
export const fullIssuesADayOf = (whose: 'your' | 'their') =>
  `10 to 70 full issues a day, by ${whose} GitRanks tier, plus 5 for each pull request merged through GitRanks, up to 100`;

/** Why issue details are hidden and how many full issues a day. */
const FULL_ISSUES: FaqEntry = {
  id: 'full-issues',
  question: 'Why are issue details hidden, and how many issues can I see in full?',
  answer: `Finding issues worth working on costs us a lot, and an open list gets copied by bots. So a list shows each issue without the details that name it. Press "See the full issue" and it opens, and stays in full on your list. That holds nothing: someone else may start it before you do. You can see ${fullIssuesADayOf('your')}. Seeing one costs no money, and it counts toward the day, given back or not.`,
  more: { href: CONTRIBUTE_RULES_PATH, label: 'How you may use issues from GitRanks' },
};

/** The landing's answer on GitHub access: shorter than the questions page's, which lists every write. */
const GITHUB_SHORT: FaqEntry = {
  ...GITHUB,
  answer:
    'With your own agent, nothing: signing in shares your public profile and email only, and your agent uses the GitHub access it has on your computer. With the hosted agent, only after you send your first pull request, and only on public repositories: we copy the project to your account, push your change, open the pull request, and post the replies you approve. Nothing on private repositories, never workflow files. You can take the access back at any time.',
};

/** How Contribute differs from Learn, on the landing only. */
const LEARN: FaqEntry = {
  id: 'learn',
  question: 'How is it different from GitRanks Learn?',
  answer:
    'Contribute is for fixing: your agent writes the fix and you review it. Learn teaches first: short lessons, and when you fix an issue, a few questions on what the fix does before the pull request can be sent.',
  more: { href: WORKSPACE_PATHS.learnHome, label: 'GitRanks Learn' },
};

/**
 * The landing's six, short, in the landing's own order: that it will change, then cost (its visitors ask that first),
 * and last how it differs from Learn. The question about maintainers is the band's ("Honest with maintainers").
 */
export const LANDING_QUESTIONS: readonly FaqEntry[] = [CHANGES, COST, GITHUB_SHORT, BILL, NOT_GOOD, LEARN];

/** The questions page: contribution first, then the guardrails, the credits, and the record last. */
export const FAQ_GROUPS: readonly FaqGroup[] = [
  {
    id: 'contributing',
    title: 'Contributing',
    entries: [
      {
        id: 'who-runs',
        question: 'Who runs the agent?',
        answer:
          "You choose. Your own agent (Claude Code, Codex, Cursor, Gemini CLI, Antigravity, VS Code or another MCP client) works on your computer and opens the pull request from your GitHub account, after you say yes. Or ours: Claude on Claude Managed Agents, a hosted agent service Anthropic offers in beta, running in a sandbox in your own Anthropic organization on your API key. Your key serves only your attempts, never anyone else's.",
        more: { href: MCP_DOCS_PATH, label: 'Install the plugin' },
      },
      {
        id: 'agent-sign-in',
        question: 'How does my own agent connect?',
        answer:
          "It signs in with your GitHub account. Install our plugin, or add our MCP server, and sign in as its setup says: your browser opens GitRanks, where you press Allow. Then say “gitranks”. Your agent can show you issues, start one for you, follow your pull requests and change what you are offered. The sign-in gives GitRanks no way to write to GitHub, and your agent can't see your Claude key. The Agent tab lists every agent you connected, each with Disconnect. A client that can't sign in, or a script, uses a personal token: make one under Connect another agent there.",
        more: { href: MCP_DOCS_PATH, label: 'How to install it, per tool' },
      },
      {
        id: 'whose-name',
        question: 'Whose name is on the pull request?',
        answer:
          'Yours. Your own agent opens it from your GitHub account, after you say yes. With the hosted agent, or our plugin before version 1.0, GitRanks opens it in your name once you approve it; while autopilot is off, nothing is sent before that. Its text says which AI agent wrote it and that it came through GitRanks, unless the project forbids such a line. You answer the review: an agent drafts the replies, and only the ones you agree to are posted.',
      },
      {
        id: 'maintainers-themselves',
        question: "Why don't maintainers just run an agent themselves?",
        answer:
          "Some do. Most issues wait for time, not for an agent: someone has to pick the issue, check the change on a real setup, read the diff and answer the review. You bring that time, and the credits. The maintainer gets a pull request a person said yes to and answers for, and about 10 a month in one repo. Maintainers who'd rather do it themselves can opt their repo out.",
        more: { href: MAINTAINERS_PATH as Route, label: 'For maintainers' },
      },
    ],
  },
  {
    id: 'guardrails',
    title: 'Guardrails',
    entries: [
      {
        id: 'agent-wrong',
        question: 'What happens when the agent is wrong?',
        answer:
          "Usually you find out first. Your own agent shows you the change and the tests it ran, says what deserves a second look, and asks before it opens anything. With the hosted agent, every change goes through our checks (it stays within your size limits, touches no workflow, CI or license file, adds nothing that looks like a secret, and the tests the agent ran passed) and then waits for you: discard it, or send it back with a note. If a maintainer asks for changes, you or your agent can follow up on the same pull request; if they close it, that's the end of it. A pull request no one answers for 30 days gets you a warning. One your own agent opened stays yours to close; one we opened for you we close at 45 days, at least 15 days after the warning, unless you keep it open. Two misses in one repo within 90 days (no answer for 30 days, or closed as wrong, low quality or harshly) take it out of the shared pool for 90 days; a merge cancels its own miss. A maintainer who closes one saying the project takes no AI-made pull requests takes the repo out of Contribute for 90 days, one who asks us to stay away for 365. You answer for what you submit, so review it as you would anyone's code.",
      },
      FAIR,
      FULL_ISSUES,
      {
        id: 'autopilot',
        question: 'Is there an autopilot?',
        answer: `Not yet. ${AUTOPILOT_LAUNCH_LINE} When it opens, it stays off until you turn it on, unlocks after ${AUTOPILOT_UNLOCK_AT} of your pull requests are merged through GitRanks, never submits on beginner issues or in repos that don't allow it, and emails you an hour before each submission so you can stop it.`,
      },
      GITHUB,
    ],
  },
  {
    id: 'credits',
    title: 'Cost and credits',
    entries: [
      {
        id: 'cost-per-pr',
        question: 'What does a pull request cost?',
        answer:
          "GitRanks is free. With your own agent, a pull request costs what your agent's plan costs; nothing is spent through us. With our agent on your Claude key, each run spends API credits and stops at the budget you set (counted at Anthropic's list prices), and Agent runs shows what each one spent. The model and effort you pick, and the size of the change, decide most of it.",
      },
      {
        id: 'plan-credits',
        question: "Can I use my Claude plan's credits?",
        answer:
          "Claude Max, Ultra and Team plans come with monthly API credits: $100 on Max, $200 on Ultra, and Team's pooled, up to $500. They apply to API usage in the Console organization linked to your plan: if your key is in that organization, our agent's runs draw on them. Anthropic's terms decide what they cover and when they lapse, not ours. Keep auto-reload off: it looks only at credits you bought, and can charge your card even while your plan's credits remain.",
      },
      BILL,
    ],
  },
  {
    id: 'changes-and-record',
    title: 'Changes and your record',
    entries: [
      CHANGES,
      {
        id: 'record',
        question: 'Does it count toward my rank?',
        answer: 'Merged pull requests stay on your GitHub profile, and can count toward your Contributor rank.',
      },
      {
        id: 'leave',
        question: 'How do I stop?',
        answer:
          'Pause any time, remove your key or disconnect your agent on the Agent tab. Revoke the GitHub access or delete your Contribute data in Settings (a few records stay a while; the Privacy policy says which). Your merged pull requests stay yours.',
        more: { href: '/privacy#contribute' as Route, label: 'What the Privacy policy says stays' },
      },
    ],
  },
];
