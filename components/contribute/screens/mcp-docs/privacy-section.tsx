import Link from 'next/link';

import { LINK } from './site-text';
import { DocSection } from '@/components/contribute/screens/public-pages';
import { CONTACT_EMAIL } from '@/lib/legal';
import { FAQ_PATH, MAINTAINERS_PATH } from '@/lib/workspace/paths';

const SENT = [
  "The access token from your agent's sign-in, or your personal token, in a header on every request, and the name and version of your client when it connects. Like any server, we see your IP address.",
  'What your agent passes the tools: the filters, the issue it takes, the repo commands it found.',
  'The patch it hands back (git format-patch of its own commits), the tests it ran and their output, its report and the notes it writes for you, the pull request text and the replies it drafts.',
  "Your agent's name and model, as it reports them, for the pull request's footer.",
  'Screenshots, only when you hand back a proof.',
];

const NEVER_ASKED = [
  "Your conversation with your agent, or your model provider's key or bill.",
  'Other files on your computer, your environment, or other credentials.',
];

/** What an agent's calls send, and what is never asked for. */
export function PrivacySection() {
  return (
    <DocSection
      id="privacy"
      title="What is sent to mcp.gitranks.com"
      text="Your agent runs on your machine. Only what it passes the tools reaches us."
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <h3 className="text-base font-semibold">Sent</h3>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm">
            {SENT.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="text-base font-semibold">What we never ask for</h3>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm">
            {NEVER_ASKED.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </div>
      <p className="text-sm">
        The patch waits for your review. Once you approve it, we push it to your fork and open the pull request in your
        name. Your agent writes what it sends, so keep its permission prompts on; a patch that adds a line that looks
        like a secret is refused. Delete your Contribute data in Settings at any time (a few records stay a while); the{' '}
        <a href="/privacy#contribute" className={LINK}>
          Privacy policy
        </a>{' '}
        has the details. Questions:{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>
          {CONTACT_EMAIL}
        </a>
        . More in the{' '}
        <Link href={FAQ_PATH} prefetch={false} className={LINK}>
          questions
        </Link>
        ; maintainers, see{' '}
        <Link href={MAINTAINERS_PATH} prefetch={false} className={LINK}>
          the rules in your repo
        </Link>
        .
      </p>
    </DocSection>
  );
}
