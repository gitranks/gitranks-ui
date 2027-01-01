import type { Metadata } from 'next';

import { BUILD_MCP_SERVER, buildAgentSetupOf, buildInstallLinkOf } from './agent-setup';
import type { BuildMine, BuildStart } from './build-mine';
import { durationWordsOf } from './duration';
import type { BuildProjectCardFieldsFragment } from './graphql/projects.generated';
import { languageNameOf } from '@/lib/course-kit/learn-question';
import type { AgentConnectVariant } from '@/lib/workspace/agent/agent-connect';

/*
 * The start flow, `/build/start`: what "Connect your agent" opens. Two steps, both always on the page: connect your
 * agent, then start your project. The page moves on by itself when the agent calls and when the build starts. Its
 * words are here, so the page and the design catalogue draw the same ones.
 */

/** The flow's two steps, as the line at the top names them. */
export const BUILD_START_STEPS = ['Your agent', 'Your project'] as const;

/** The page's title and its line. */
export const BUILD_START_HEAD = {
  title: 'Start building',
  text: 'Connect your own agent once. Then one sentence in it starts your project.',
} as const;

/** The page is the person's own: never indexed. */
export const BUILD_START_METADATA: Metadata = {
  title: BUILD_START_HEAD.title,
  robots: { index: false, follow: false },
};

/** No call this long after "I added it": the waiting line says so. */
export const BUILD_START_LATE_MS = 10 * 60_000;

/** The words of the two step cards. */
export const BUILD_START_WORDS = {
  agentTitle: '1 · Connect your agent',
  agentIntro: 'Once per computer. Your agent works with the plan you already have.',
  signInText:
    'Your GitHub account is needed from here: your agent signs in with it, and your place in each build is kept under it.',
  signIn: 'Sign in with GitHub',
  anotherAgent: 'Connect another agent',
  projectTitle: '2 · Start your project',
  projectLocked: 'Shows when your agent is connected.',
  pick: 'Pick what to build. You can build the others later.',
  pickNone: 'Pick what to build on the list of projects.',
  pickNoneLink: 'See the projects',
  sayLabel: 'Ask your agent',
  copy: 'Copy the sentence',
  pickAnother: 'Pick another project',
  movesOn: 'This page moves on by itself when your build starts, usually within a minute of the sentence.',
  reminders:
    'We email you twice at most for a project: when its gold test opens, and once if your build stands still for 3 days.',
  remindersOff: 'Turn it off in Settings',
  startedTitle: 'Your build has started',
  openProject: 'Open the project',
  home: 'Build home',
  startedFoot: 'Your place shows on the project’s page and on Build home from now on.',
  lost: 'We could not read where you stand. This page keeps checking; if this line stays, reload it.',
  anotherAdded: 'Added? Say the sentence in it.',
} as const;

/** The agent's part of step 1: Build's own words in the shared connect steps, where signing in is the one way. */
export const BUILD_AGENT_VARIANT: AgentConnectVariant = {
  intro: BUILD_START_WORDS.agentIntro,
  about: (name) =>
    `${name} signs in to GitRanks with your GitHub account, and you allow it in your browser. For Build it gets one step at a time, brings in the code of that step, and tells us the step works. It writes only inside the folder of your build. Disconnect it any time on the Agent page.`,
  otherAgent: `Another agent? Add ${BUILD_MCP_SERVER.url} to it as an MCP server, and sign in when it asks.`,
  setupOf: buildAgentSetupOf,
  installOf: buildInstallLinkOf,
  late: {
    ms: BUILD_START_LATE_MS,
    title: (name) => `${name} has not called GitRanks after 10 minutes.`,
    text: (_client, check) => `Check that it is running. ${check} This page moves on by itself when the call comes.`,
  },
};

/**
 * "Connect another agent", with one connected already: the page can't tell whose call it hears, so it waits for none and
 * says what to do next.
 */
export const BUILD_ANOTHER_AGENT_VARIANT: AgentConnectVariant = {
  ...BUILD_AGENT_VARIANT,
  unseen: BUILD_START_WORDS.anotherAdded,
};

/** Over "Continue my build" for a person whose build has no agent to go on in. */
export const NO_AGENT_WORDS =
  'No agent of yours is connected to GitRanks Build now. Connecting one takes about a minute. Then say this in it:';

/** "Claude Code is connected"; "Your agent is connected" when the page does not know which agent called. */
export const connectedTitleOf = (agent: string | null) => `${agent ?? 'Your agent'} is connected`;

/** What step 2 says over the sentence, for the agent named, or any. */
export const sayIntroOf = (agent: string | null) =>
  `Say this in ${agent ?? 'your agent'}. It asks which language and which folder, checks that the language runs on your machine, and starts with step 1.`;

/** The sentence that starts a project in the agent: "Teach me how to build an MCP server with GitRanks". */
export const buildSayOf = (project: Pick<BuildProjectCardFieldsFragment, 'thing'>) =>
  `Teach me how to build ${project.thing} with GitRanks`;

/** The way back to a project the flow was opened from. */
export const backToProjectOf = (project: Pick<BuildProjectCardFieldsFragment, 'name'>) => `Back to ${project.name}`;

const LEVEL_WORDS: Record<number, string> = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };

/** A project's row under its line: "Easy · 16 steps · about an hour and a half". A count of nothing is left out. */
export function projectRowMetaOf(
  project: Pick<BuildProjectCardFieldsFragment, 'level' | 'baseSteps' | 'minutes'>,
): string {
  return [
    LEVEL_WORDS[project.level],
    project.baseSteps > 0 ? `${project.baseSteps} ${project.baseSteps === 1 ? 'step' : 'steps'}` : null,
    durationWordsOf(project.minutes) || null,
  ]
    .filter(Boolean)
    .join(' · ');
}

/** What the started card says: the project, the language, and the step the agent is on while the base is built. */
export function startedTextOf(build: Pick<BuildMine, 'project' | 'language' | 'state'>): string {
  const place =
    build.state.kind === 'in_progress' ? ` Your agent is on step ${build.state.step.number} of ${build.state.of}.` : '';
  return `${build.project.name}, in ${languageNameOf(build.language)}.${place} Go on there: it brings in each step, and you try it.`;
}

/**
 * Where the flow stands: a visitor signs in; then the agent; then the project; then the build has started. A build with
 * no agent connected (disconnected since, or connected to another product) is at the agent's step again.
 */
export type BuildStartStage = 'sign_in' | 'agent' | 'project' | 'started';

export function buildStartStageOf({
  signedIn,
  start,
}: {
  signedIn: boolean;
  start: BuildStart | null;
}): BuildStartStage {
  if (!signedIn) return 'sign_in';
  if (!start?.agentConnected) return 'agent';
  return start.build ? 'started' : 'project';
}

/** The step the line at the top marks: the agent's, the project's, or both done once the build started. */
export const stripStepOf = (stage: BuildStartStage): 1 | 2 | 3 =>
  stage === 'started' ? 3 : stage === 'project' ? 2 : 1;

/**
 * The state read again, over the one the page holds: an agent that connected stays connected and a build that started
 * stays started, so an answer that missed a field (a read that failed half way) never moves the page back.
 */
export function mergeBuildStart(held: BuildStart | null, read: BuildStart | null): BuildStart | null {
  if (!read) return held;
  return {
    agentConnected: read.agentConnected || (held?.agentConnected ?? false),
    build: read.build ?? held?.build ?? null,
  };
}

/** The project the address names, among the live ones; none when it names no live project. */
export const projectOfAddress = (projects: readonly BuildProjectCardFieldsFragment[], slug: string | null) =>
  slug ? (projects.find((project) => project.slug === slug) ?? null) : null;
