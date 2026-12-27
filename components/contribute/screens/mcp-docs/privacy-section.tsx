import Link from 'next/link';

import { LINK } from './site-text';
import { DocSection } from '@/components/contribute/screens/public-pages';
import { MCP_DOC_NEVER, MCP_DOC_RECEIVES } from '@/lib/contribute/mcp-docs';
import { CONTACT_EMAIL } from '@/lib/legal';
import { MAINTAINERS_PATH } from '@/lib/workspace/paths';

const LISTS = [
  { title: 'It receives', lines: MCP_DOC_RECEIVES },
  { title: 'It never does', lines: MCP_DOC_NEVER },
];

/** What an agent's calls send, and what GitRanks never does or asks for. */
export function PrivacySection() {
  return (
    <DocSection
      id="privacy"
      title="What GitRanks receives"
      text="Your agent runs on your computer. Only what it passes the tools reaches us."
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {LISTS.map(({ title, lines }) => (
          <div key={title} className="flex flex-col gap-2">
            <h3 className="text-base font-semibold">{title}</h3>
            <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm">
              {lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="text-sm">
        Delete your Contribute data in Settings at any time (a few records stay a while); the{' '}
        <a href="/privacy#contribute" className={LINK}>
          Privacy policy
        </a>{' '}
        has the details. Questions:{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>
          {CONTACT_EMAIL}
        </a>
        . Maintainers, see{' '}
        <Link href={MAINTAINERS_PATH} prefetch={false} className={LINK}>
          the rules in your repo
        </Link>
        .
      </p>
    </DocSection>
  );
}
