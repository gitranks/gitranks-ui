import { describe, expect, it } from 'vitest';

import { buildBuilt, buildInPart, buildInProgress, buildTestLeft } from './__fixtures__/builds';
import { type BuildState, buildMineOf, buildMinesOf } from './build-mine';
import type { BuildMineFieldsFragment } from './graphql/projects.generated';

type StateAnswer = BuildMineFieldsFragment['state'];

/** A state as the API answers it: every kind's fields, null where the kind has none. */
const answered = (state: BuildState): StateAnswer => ({
  step: null,
  of: null,
  builtAt: null,
  score: null,
  ...state,
  gold: 'gold' in state ? { date: null, at: null, ...state.gold } : null,
});
const withState = (state: StateAnswer): BuildMineFieldsFragment => ({ ...buildInProgress, state });
const stateOf = (state: StateAnswer) => buildMineOf(withState(state))?.state ?? null;

const step = { slug: 'read-a-file', title: 'Read a file', number: 3 };
const progress = answered({ kind: 'in_progress', step, of: 16 });
const built = answered({ kind: 'built', builtAt: '2026-11-26T11:30:00.000Z', score: 9, gold: { kind: 'open' } });

describe("a person's build as the site reads it", () => {
  it.each<BuildState>([
    { kind: 'in_progress', step, of: 16 },
    { kind: 'test_left' },
    { kind: 'built', builtAt: '2026-11-26T11:30:00.000Z', score: 9, gold: { kind: 'open' } },
    { kind: 'built', builtAt: '2026-11-26T11:30:00.000Z', score: 9, gold: { kind: 'opens_on', date: '2026-12-03' } },
    { kind: 'built', builtAt: '2026-11-26T11:30:00.000Z', score: 9, gold: { kind: 'earned', at: '2026-12-04' } },
  ])("gives a state its own kind's fields alone: %o", (state) => {
    expect(stateOf(answered(state))).toEqual(state);
  });

  it('keeps the rest of the build as answered, a part in progress too', () => {
    for (const build of [buildInProgress, buildTestLeft, buildBuilt, buildInPart]) {
      expect(buildMineOf({ ...build, state: answered(build.state) })).toEqual(build);
    }
  });

  it('keeps a score of nothing', () => {
    expect(stateOf({ ...built, score: 0 })).toMatchObject({ kind: 'built', score: 0 });
  });

  it.each<[string, StateAnswer]>([
    ['a step to do with no step', { ...progress, step: null }],
    ['a step to do with no count of steps', { ...progress, of: null }],
    ['a built project with no day', { ...built, builtAt: null }],
    ['a built project with no score', { ...built, score: null }],
    ['a built project with no gold test', { ...built, gold: null }],
    ['a gold test that opens on no day', { ...built, gold: { kind: 'opens_on', date: null, at: null } }],
    ['a gold test earned at no time', { ...built, gold: { kind: 'earned', date: null, at: null } }],
  ])('leaves out %s, and keeps the other builds in their order', (_name, state) => {
    expect(
      buildMinesOf([withState(progress), withState(state), withState(built)]).map((one) => one.state.kind),
    ).toEqual(['in_progress', 'built']);
  });
});
