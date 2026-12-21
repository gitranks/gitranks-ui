import { DocSection } from '@/components/contribute/screens/public-pages';
import { MCP_TOKENS_MAX } from '@/lib/contribute/mcp-docs';

/** What an agent that signs in, and a personal token, may do, and what is kept of each. */
export function AuthSection() {
  return (
    <DocSection id="auth" title="Sign-in and tokens">
      <h3 className="text-base font-semibold">An agent that signs in</h3>
      <ul className="flex list-disc flex-col gap-2 pl-5">
        <li>
          You allow it on GitRanks, signed in with GitHub. It can see the issues picked for you and take one, hand back
          changes for your review, and see the issues you took and your pull requests.
        </li>
        <li>
          It can&apos;t open a pull request, push or post on GitHub (you approve each pull request on GitRanks), or see
          your Claude key, settings or GitHub access.
        </li>
        <li>
          Its access lasts an hour, and the agent renews it by itself. Unused for 30 days, it has to sign in again.
        </li>
        <li>
          We keep the name its client gives itself, the address it returns to after signing in, hashes of its tokens,
          and when it connected and was last used. Nothing for you to copy or keep secret.
        </li>
        <li>It is listed on Contribute&apos;s Agent tab. Disconnect there stops it at once.</li>
      </ul>
      <h3 className="text-base font-semibold">A personal token</h3>
      <ul className="flex list-disc flex-col gap-2 pl-5">
        <li>
          For a client that can&apos;t sign in, or a script. It starts with{' '}
          <code className="font-mono text-sm">gr_</code>. Make one per computer or agent, up to {MCP_TOKENS_MAX} at
          once; each has a name you can see on the Agent tab.
        </li>
        <li>
          It lets an agent find, take and hand back work for you. It can&apos;t open a pull request, read your GitHub
          account or spend money.
        </li>
        <li>
          We keep a hash of it, its last 4 characters, its name and when it was last used, never the token. Our proxy
          and the server keep it out of our logs.
        </li>
        <li>Revoke it any time on Contribute&apos;s Agent tab. A revoked token stops working at once.</li>
      </ul>
    </DocSection>
  );
}
