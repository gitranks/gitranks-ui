import { changeWithoutOf, type FlaggedFiles } from './flagged-files';
import type { PullRequestChange } from './pull-request-page.types';

/**
 * What Approve says about the agent's own checks, from its result: the facts at the top of the card (the tests, the
 * test that must fail without the fix, the risk, the size and the files to look at) and one row per check it ran. A
 * fact is said only when the agent reported it: no test run, no risk, no line.
 */

/** One check as the agent reported it. `expect: 'fail'`: the new test run without the fix, which must fail. */
export type AgentTest = { command: string; passed: boolean; notRun?: boolean | null; expect?: string | null };

/** The agent's result, as far as Approve reads it. */
export type AgentResult = {
  risk?: string | null;
  riskNotes?: string | null;
  tests?: readonly AgentTest[] | null;
};

export type AgentTone = 'good' | 'warning' | 'plain';

/** One line at the top of the card: its kind (for its icon), a strong lead and a quiet reason. */
export type AgentFact = { kind: 'tests' | 'proof' | 'risk' | 'size'; tone: AgentTone; lead: string; text: string };

/** One check the agent ran, with what came of it. */
export type AgentCheckRow = { command: string; result: string; tone: AgentTone };

/**
 * A test that must fail without the fix: marked so, or an older run's that names its reverted fix and failed. The
 * same rule as the API's.
 */
const expectsFailure = (test: AgentTest) =>
  test.expect === 'fail' || (!test.passed && !test.notRun && /\(fix reverted\)|without the fix/i.test(test.command));

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** One row per check, in the agent's order. */
export function agentCheckRowsOf(result: AgentResult | null | undefined): AgentCheckRow[] {
  return (result?.tests ?? [])
    .filter((test) => test.command.trim())
    .map((test) => {
      const command = test.command.trim();
      if (test.notRun) return { command, result: 'Could not run', tone: 'warning' };
      if (expectsFailure(test)) {
        return test.passed
          ? { command, result: 'Passes without the fix', tone: 'warning' }
          : { command, result: 'Fails without the fix, as it should', tone: 'good' };
      }
      return test.passed ? { command, result: 'Pass', tone: 'good' } : { command, result: 'Fails', tone: 'warning' };
    });
}

/** The tests' line: what passed, failed or could not run, the tests that must fail left out. */
function testsFactOf(tests: readonly AgentTest[]): AgentFact | null {
  const plain = tests.filter((test) => !expectsFailure(test));
  if (!plain.length) {
    // Only the run without the fix: nothing shows the change passes with it.
    return tests.length
      ? {
          kind: 'tests',
          tone: 'warning',
          lead: 'No run with the fix.',
          text: 'Your agent reported only the run without it.',
        }
      : null;
  }
  const notRun = plain.filter((test) => test.notRun).length;
  const failing = plain.filter((test) => !test.passed && !test.notRun).length;
  const total = plain.length;
  const what = `${total} ${plural(total, 'check', 'checks')} your agent ran.`;
  if (notRun === total) {
    return {
      kind: 'tests',
      tone: 'warning',
      lead: 'The tests could not run.',
      text: 'Check the change yourself before you send it.',
    };
  }
  if (failing) {
    return {
      kind: 'tests',
      tone: 'warning',
      lead: `${failing} of ${total} ${plural(total, 'check', 'checks')} ${plural(failing, 'fails', 'fail')}${notRun ? `, ${notRun} could not run` : ''}.`,
      text: 'Read them under What your agent did before you send it.',
    };
  }
  if (notRun) {
    return {
      kind: 'tests',
      tone: 'warning',
      lead: `${total - notRun} of ${total} checks pass;`,
      text: `${notRun} could not run.`,
    };
  }
  return { kind: 'tests', tone: 'good', lead: 'The tests pass.', text: what };
}

/** The line for the tests that must fail without the fix: whether they did. */
function proofFactOf(tests: readonly AgentTest[]): AgentFact | null {
  const proofs = tests.filter((test) => !test.notRun && expectsFailure(test));
  if (!proofs.length) return null;
  const many = proofs.length > 1;
  if (proofs.some((test) => test.passed)) {
    return {
      kind: 'proof',
      tone: 'warning',
      lead: many ? 'A new test passes without the fix,' : 'Its new test passes without the fix,',
      text: 'so it may not test this bug.',
    };
  }
  return {
    kind: 'proof',
    tone: 'good',
    lead: many ? 'Its new tests fail without the fix,' : 'Its new test fails without the fix,',
    text: many ? 'so they test this bug.' : 'so it tests this bug.',
  };
}

const RISKS: Record<string, { lead: string; tone: AgentTone }> = {
  LOW: { lead: 'Low risk.', tone: 'good' },
  MEDIUM: { lead: 'Medium risk.', tone: 'warning' },
  HIGH: { lead: 'High risk.', tone: 'warning' },
};

/** The risk the agent rated, with its note; a note alone is worth a look. */
function riskFactOf(result: AgentResult): AgentFact | null {
  const notes = result.riskNotes?.trim() ?? '';
  const risk = result.risk ? RISKS[result.risk] : undefined;
  if (risk) return { kind: 'risk', ...risk, text: notes };
  return notes ? { kind: 'risk', tone: 'plain', lead: 'Worth a look:', text: notes } : null;
}

/** The size, without what was left out, and the files to look at; null when the change has no counts. */
function sizeFactOf(change: PullRequestChange, flagged: FlaggedFiles | null): AgentFact | null {
  const { files, added, removed } = changeWithoutOf(change, flagged);
  if (!files) return null;
  const counts = [
    added ? `${added} ${plural(added, 'line', 'lines')} added` : '',
    removed ? (added ? `${removed} removed` : `${removed} ${plural(removed, 'line', 'lines')} removed`) : '',
  ].filter(Boolean);
  const lead = `${files} ${plural(files, 'file', 'files')}${counts.length ? `: ${counts.join(', ')}` : ''}.`;
  const look = flagged?.files.filter((file) => !flagged.leftOut.includes(file.path)).length ?? 0;
  if (look) {
    return {
      kind: 'size',
      tone: 'warning',
      lead,
      text: `${look} ${plural(look, 'file', 'files')} to look at first, under The change.`,
    };
  }
  // Whether there are files to look at is said only when the API answered.
  return { kind: 'size', tone: 'plain', lead, text: flagged ? 'No lockfile, CI or binary file.' : '' };
}

/** The card's facts, in the order a reviewer weighs them. */
export function agentFactsOf(
  result: AgentResult | null | undefined,
  change: PullRequestChange,
  flagged: FlaggedFiles | null,
): AgentFact[] {
  const tests = result?.tests ?? [];
  return [
    testsFactOf(tests),
    proofFactOf(tests),
    result ? riskFactOf(result) : null,
    sizeFactOf(change, flagged),
  ].filter((fact): fact is AgentFact => fact !== null);
}
