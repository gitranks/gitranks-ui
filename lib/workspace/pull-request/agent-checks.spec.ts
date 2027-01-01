import { describe, expect, it } from 'vitest';

import { agentCheckRowsOf, agentFactsOf } from './agent-checks';

const change = { summary: null, files: 15, added: 142, removed: 36 };
const noFlags = { files: [], leftOut: [] };

describe('agentFactsOf', () => {
  it('says the tests pass, the new test fails without the fix, the risk and the size', () => {
    const facts = agentFactsOf(
      {
        risk: 'LOW',
        riskNotes: 'The totals are unchanged.',
        tests: [
          { command: 'the new tests (fix reverted)', passed: false, expect: 'fail' },
          { command: 'yarn test', passed: true },
          { command: 'tsc --noEmit', passed: true },
        ],
      },
      change,
      noFlags,
    );
    expect(facts).toEqual([
      { kind: 'tests', tone: 'good', lead: 'The tests pass.', text: '2 checks your agent ran.' },
      { kind: 'proof', tone: 'good', lead: 'Its new test fails without the fix,', text: 'so it tests this bug.' },
      { kind: 'risk', tone: 'good', lead: 'Low risk.', text: 'The totals are unchanged.' },
      {
        kind: 'size',
        tone: 'plain',
        lead: '15 files: 142 lines added, 36 removed.',
        text: 'No lockfile, CI or binary file.',
      },
    ]);
  });

  it('warns when a check fails, a check could not run, or the new test passes without the fix', () => {
    const facts = agentFactsOf(
      {
        tests: [
          { command: 'npm test', passed: false },
          { command: 'npm run lint', passed: true },
          { command: 'the new test without the fix', passed: true, expect: 'fail' },
        ],
      },
      change,
      null,
    );
    expect(facts.map(({ lead, tone }) => [lead, tone])).toEqual([
      ['1 of 2 checks fails.', 'warning'],
      ['Its new test passes without the fix,', 'warning'],
      ['15 files: 142 lines added, 36 removed.', 'plain'],
    ]);
    expect(agentFactsOf({ tests: [{ command: 'npm test', passed: false, notRun: true }] }, change, null)[0]).toEqual({
      kind: 'tests',
      tone: 'warning',
      lead: 'The tests could not run.',
      text: 'Check the change yourself before you send it.',
    });
  });

  it('says nothing the agent did not report, and nothing about flagged files the API did not answer', () => {
    expect(agentFactsOf(null, { summary: null, files: 0, added: 0, removed: 0 }, null)).toEqual([]);
    expect(agentFactsOf({ risk: null, riskNotes: null, tests: [] }, change, null)).toEqual([
      { kind: 'size', tone: 'plain', lead: '15 files: 142 lines added, 36 removed.', text: '' },
    ]);
  });

  it('counts the files to look at, without those left out', () => {
    const flagged = {
      files: [
        { path: 'yarn.lock', kind: 'lockfile' as const, added: 10, removed: 0, bytes: null },
        { path: 'logo.png', kind: 'binary' as const, added: 0, removed: 0, bytes: 1200 },
      ],
      leftOut: ['logo.png'],
    };
    expect(agentFactsOf(null, change, flagged)).toEqual([
      {
        kind: 'size',
        tone: 'warning',
        lead: '14 files: 142 lines added, 36 removed.',
        text: '1 file to look at first, under The change.',
      },
    ]);
  });

  it('warns when the only run is the one without the fix, and counts what could not run beside what fails', () => {
    const proofOnly = agentFactsOf({ tests: [{ command: 'new test (fix reverted)', passed: false }] }, change, null);
    expect(proofOnly.slice(0, 2)).toEqual([
      {
        kind: 'tests',
        tone: 'warning',
        lead: 'No run with the fix.',
        text: 'Your agent reported only the run without it.',
      },
      { kind: 'proof', tone: 'good', lead: 'Its new test fails without the fix,', text: 'so it tests this bug.' },
    ]);
    const mixed = agentFactsOf(
      {
        tests: [
          { command: 'npm test', passed: false },
          { command: 'npm run e2e', passed: false, notRun: true },
          { command: '', passed: true },
          { command: 'new test without the fix', passed: false, notRun: true, expect: 'fail' },
        ],
      },
      change,
      null,
    );
    // An empty command still counts; a test without the fix that could not run proves nothing either way.
    expect(mixed.map((fact) => fact.lead)).toEqual([
      '1 of 3 checks fails, 1 could not run.',
      '15 files: 142 lines added, 36 removed.',
    ]);
  });

  it('keeps a risk note without a rating as worth a look', () => {
    expect(agentFactsOf({ riskNotes: 'Touches the parser.' }, { ...change, files: 0 }, null)).toEqual([
      { kind: 'risk', tone: 'plain', lead: 'Worth a look:', text: 'Touches the parser.' },
    ]);
  });
});

describe('agentCheckRowsOf', () => {
  it('gives each check what came of it, in the agent’s order', () => {
    expect(
      agentCheckRowsOf({
        tests: [
          { command: 'new test (fix reverted)', passed: false },
          { command: 'npm test', passed: true },
          { command: 'npm run e2e', passed: false, notRun: true },
          { command: '  ', passed: true },
          { command: 'npm run lint', passed: false },
        ],
      }),
    ).toEqual([
      { command: 'new test (fix reverted)', result: 'Fails without the fix, as it should', tone: 'good' },
      { command: 'npm test', result: 'Pass', tone: 'good' },
      { command: 'npm run e2e', result: 'Could not run', tone: 'warning' },
      { command: 'npm run lint', result: 'Fails', tone: 'warning' },
    ]);
  });
});
