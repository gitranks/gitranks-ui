import { CheckIcon, XIcon } from 'lucide-react';
import Link from 'next/link';

import { AuthorizeActions } from './authorize-actions';
import { SayWord } from './authorize-next-step';
import { CardContent, CardFooter } from '@/components/ui/card';
import { OtherAccountButton } from '@/components/workspace/setup/managed-sign-out';
import type { ContributeOAuthRequestFieldsFragment } from '@/lib/workspace/graphql/agent.generated';
import { afterAllowOf, GITRANKS_WILL, GITRANKS_WILL_NOT } from '@/lib/workspace/mcp/consent-words';
import { clientNameOf, clientWhereTextOf } from '@/lib/workspace/mcp/oauth-consent';
import { settingsPathOf } from '@/lib/workspace/paths';

const LINK = 'font-medium underline underline-offset-2 hover:text-foreground';

/** What to do once the agent is allowed: go back to it, or open it anew, and the word to say. */
export function AfterAllow({ lead, clientName }: { lead: 'Then' | 'Now'; clientName: string | null }) {
  const { go, reload } = afterAllowOf(clientName);
  return (
    <div className="flex flex-col gap-1" data-authorize-next="">
      <p className="text-base font-medium">
        {lead} {go} <SayWord />
      </p>
      {reload ? (
        <p className="text-sm text-muted-foreground">
          If it does not know GitRanks yet, type <code className="font-mono">{reload}</code> first.
        </p>
      ) : null}
      <p className="text-sm text-muted-foreground">You can ask in your own language.</p>
    </div>
  );
}

/** Which account connects, the way to another one, and who does the work. */
export function AgentAskLead({ login }: { login: string }) {
  return (
    <>
      You are connecting as <strong className="font-semibold wrap-anywhere text-foreground">@{login}</strong>. Not you?{' '}
      <OtherAccountButton className={LINK}>Use another GitHub account</OtherAccountButton>. Your pull requests must come
      from this account.
    </>
  );
}

function Lines({ title, lines, will }: { title: string; lines: readonly string[]; will: boolean }) {
  const Mark = will ? CheckIcon : XIcon;
  return (
    <section className="flex flex-col gap-2">
      <h2 className="m-0 text-sm font-semibold">{title}</h2>
      <ul className="m-0 flex list-none flex-col gap-2 p-0 text-foreground/80">
        {lines.map((line) => (
          <li key={line} className="flex gap-2.5">
            <Mark
              aria-hidden="true"
              strokeWidth={2.4}
              className={`mt-px size-4.5 flex-none ${will ? 'text-positive' : 'text-muted-foreground'}`}
            />
            {line}
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The ask of an agent that opens the pull request itself: who does what, what GitRanks will and will not do, Allow, and
 * what to do next, which shows before the press too, since a terminal tool's own page replaces this one. Then the small
 * print: the name is the app's own claim, where Allow goes back to, how to undo it, the privacy policy and the terms.
 */
export function AgentAsk({ requestId, request }: { requestId: string; request: ContributeOAuthRequestFieldsFragment }) {
  const clientName = clientNameOf(request);
  const where = clientWhereTextOf(request.clientWhere);
  return (
    <>
      <CardContent className="flex flex-col gap-5 text-sm" data-authorize-words="">
        {where.warning ? (
          <p role="note" className="rounded-lg border border-warning/40 bg-warning-soft px-3.5 py-2.5 font-medium">
            {where.warning}
          </p>
        ) : null}
        <p className="text-base">
          Your coding agent makes the fix on your computer. After you say yes, it opens the pull request from your own
          GitHub account.
        </p>
        <Lines title="GitRanks will:" lines={GITRANKS_WILL} will />
        <Lines title="GitRanks will not:" lines={GITRANKS_WILL_NOT} will={false} />
        {request.replaces ? (
          <p className="font-medium" data-authorize="replaces">
            This replaces your connection {request.replaces.name}.
          </p>
        ) : null}
      </CardContent>
      <CardFooter className="flex flex-col items-stretch gap-3">
        <AuthorizeActions
          requestId={requestId}
          cancelUrl={request.cancelUrl}
          clientName={clientName ?? undefined}
          next="said"
        >
          <AfterAllow lead="Then" clientName={clientName} />
          <div className="flex flex-col gap-1.5 text-xs text-muted-foreground" data-authorize="small-print">
            <p>
              {clientName ? `This app calls itself ${clientName}.` : 'This app gave no name.'} After Allow, your browser
              returns to {where.text}. Didn&apos;t start this? Press Cancel.
            </p>
            <p className="flex flex-wrap gap-x-3 gap-y-1">
              <Link href={settingsPathOf('own-agent')} prefetch={false} className={LINK}>
                Disconnect any time in Settings
              </Link>
              <Link href="/privacy#contribute" prefetch={false} className={LINK}>
                Privacy policy
              </Link>
              <Link href="/terms#contribute" prefetch={false} className={LINK}>
                Terms
              </Link>
            </p>
          </div>
        </AuthorizeActions>
      </CardFooter>
    </>
  );
}
