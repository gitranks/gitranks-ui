import type { BuildHomeFieldsFragment, BuildMineListFieldsFragment } from './graphql/home.generated';
import type {
  BuildMineFieldsFragment,
  BuildProjectCardFieldsFragment,
  BuildProjectMineFieldsFragment,
  BuildStartFieldsFragment,
  BuildStepRefFieldsFragment,
} from './graphql/projects.generated';

/*
 * A person's builds as the site reads them. The API answers a build's state and its gold test as one object each, with
 * the fields of every kind; here each kind has its own fields, always set, and every answer that holds a build is made
 * of them. A build whose kind came without its fields is left out: the page has nothing true to say of it.
 */

/** Where the gold test of a built project stands. */
export type BuildGold = { kind: 'opens_on'; date: string } | { kind: 'open' } | { kind: 'earned'; at: string };

/**
 * Where a build stands, from its own record: a step of the base to do; every base step done and the test left; or
 * Built, with the end test's score and the gold test. A part in progress is told beside it (`BuildMine.partStep`).
 */
export type BuildState =
  | { kind: 'in_progress'; step: BuildStepRefFieldsFragment; of: number }
  | { kind: 'test_left' }
  | { kind: 'built'; builtAt: string; score: number; gold: BuildGold };

/** One build: one person, one project, one language. */
export type BuildMine = Omit<BuildMineFieldsFragment, 'state'> & { state: BuildState };

/** The person's side of one project. */
export type BuildProjectMine = Omit<BuildProjectMineFieldsFragment, 'builds'> & { builds: BuildMine[] };

/** Build's home for a person with a build. */
export type BuildHome = Omit<BuildHomeFieldsFragment, 'builds'> & { builds: BuildMine[] };

/** My builds. */
export type BuildMineList = Omit<BuildMineListFieldsFragment, 'inProgress' | 'built'> & {
  inProgress: BuildMine[];
  built: BuildMine[];
};

/** The start flow's state. */
export type BuildStart = Omit<BuildStartFieldsFragment, 'build'> & { build: BuildMine | null };

/**
 * What the doors into Build on Learn's and Contribute's pages read, for one course: the projects that name it, in our
 * order, and the person's builds of those projects (the one touched last first).
 */
export type BuildDoors = { projects: BuildProjectCardFieldsFragment[]; builds: BuildMine[] };

type StateAnswer = BuildMineFieldsFragment['state'];

/** The gold test's kind with its own fields; null when they did not come. */
function goldOf(gold: StateAnswer['gold']): BuildGold | null {
  if (gold?.kind === 'open') return { kind: 'open' };
  if (gold?.kind === 'opens_on') return gold.date ? { kind: 'opens_on', date: gold.date } : null;
  if (gold?.kind === 'earned') return gold.at ? { kind: 'earned', at: gold.at } : null;
  return null;
}

/** The state's kind with its own fields; null when they did not come. */
function stateOf(state: StateAnswer): BuildState | null {
  if (state.kind === 'test_left') return { kind: 'test_left' };
  if (state.kind === 'in_progress') {
    return state.step && state.of != null ? { kind: 'in_progress', step: state.step, of: state.of } : null;
  }
  const gold = goldOf(state.gold);
  if (state.kind !== 'built' || !state.builtAt || state.score == null || !gold) return null;
  return { kind: 'built', builtAt: state.builtAt, score: state.score, gold };
}

/** One build from the API's answer; null when its state's kind came without its fields. */
export function buildMineOf(answer: BuildMineFieldsFragment): BuildMine | null {
  const state = stateOf(answer.state);
  return state && { ...answer, state };
}

/** The builds of an answer, in its order. */
export const buildMinesOf = (answers: readonly BuildMineFieldsFragment[]): BuildMine[] =>
  answers.flatMap((answer) => buildMineOf(answer) ?? []);
