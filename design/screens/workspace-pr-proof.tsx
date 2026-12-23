import type { Screen } from '../registry';
import { PullRequestBox } from '@/components/workspace/pr-parts/pr-box';
import { ProofSection } from '@/components/workspace/pull-request/proof-section';
import { followUpAttempts } from '@/lib/workspace/__fixtures__/contribute-attempts';
import { NOW, views } from '@/lib/workspace/__fixtures__/contribute-views';
import { nextForProof, proofAsk, proofResult, proofSession } from '@/lib/workspace/__fixtures__/needs-you';
import { prLinks, prOnlyYouPage } from '@/lib/workspace/__fixtures__/pull-request';
import type { ContributeAttemptDetail } from '@/lib/workspace/contribute.types';
import { proofBoxWordsOf, proofShownOf } from '@/lib/workspace/pull-request/proof-shown';

/**
 * A bot asks for proof that the fix works: the pull request's box and the proof's card under it, at each step the proof
 * takes. Held back from the export (`exported: false`): the export is at its file limit.
 */

const PATH = '/my/pull-requests/harbor-kit/relay/431';

const withSession = (patch: Parameters<typeof proofSession>[0]): ContributeAttemptDetail => ({
  ...nextForProof.working,
  proof: { ask: proofAsk(), session: proofSession(patch) },
});

const STEPS: [string, ContributeAttemptDetail][] = [
  ['1 · No agent connected yet', nextForProof.notConnected],
  ['2 · The agent captures it; the last screenshots were refused', withSession({ checkError: 'slot 2: too_large' })],
  ['3 · The check did not finish', withSession({ checkError: 'timeout' })],
  ['4 · GitRanks checks the screenshots', withSession({ state: 'CHECKING' })],
  ['5 · The person checks it', nextForProof.review],
  [
    '6 · GitRanks posts it',
    withSession({
      state: 'POSTING',
      result: proofResult(),
      post: { step: 'BODY', commitSha: null, bodyAt: null, commentUrl: null, error: null },
    }),
  ],
  ['7 · Posted, and the bot was asked to read it again', nextForProof.posted],
  [
    '8 · Posted; the bot has no command to read it again',
    withSession({
      ...nextForProof.posted.proof?.session,
      post: { step: 'BODY', commitSha: null, bodyAt: null, commentUrl: null, error: null },
    }),
  ],
  [
    '9 · The proof waits for a run under way',
    { ...nextForProof.review, followUps: followUpAttempts.underWay.followUps },
  ],
  ['10 · No proof was read', { ...nextForProof.working, proof: null }],
];

function Step({ title, first }: { title: string; first: ContributeAttemptDetail }) {
  const page = prOnlyYouPage('bot_blocked');
  const shown = proofShownOf({ view: views.active, first, now: NOW });
  return (
    <div className="flex flex-col gap-3 border-t pt-4">
      <span className="text-sm font-semibold text-foreground">{title}</span>
      <PullRequestBox
        page={page}
        now={NOW}
        links={prLinks}
        enterKey={false}
        proofWords={proofBoxWordsOf(shown, page.onlyYou[0].url, !!first.proof?.ask)}
        onOnlyYou={() => {}}
      />
      {shown && shown.kind !== 'held' ? (
        <ProofSection shown={shown} view={views.active} first={first} now={NOW} />
      ) : null}
    </div>
  );
}

export const WORKSPACE_PR_PROOF_SCREENS: Screen[] = [
  {
    id: 'pull-request-proof',
    title: 'A pull request: the proof a bot asks for',
    area: 'workspace',
    route: '/my/pull-requests/[owner]/[repo]/[issue]',
    exported: false,
    sources: [
      'components/workspace/pull-request/proof-section.tsx',
      'components/workspace/pull-request/proof-card.tsx',
      'components/workspace/pull-request/proof-status-card.tsx',
      'lib/workspace/pull-request/proof-shown.ts',
    ],
    states: [
      {
        id: 'steps',
        title: 'The box and the card at each step of the proof',
        path: PATH,
        height: 5400,
        render: () => (
          <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pt-7 pb-16">
            {STEPS.map(([title, first]) => (
              <Step key={title} title={title} first={first} />
            ))}
          </main>
        ),
      },
    ],
  },
];
