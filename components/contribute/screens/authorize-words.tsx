import { CheckIcon } from 'lucide-react';
import Link from 'next/link';

import { AuthorizeActions } from './authorize-actions';
import { CardContent, CardFooter } from '@/components/ui/card';
import { OtherAccountButton } from '@/components/workspace/setup/managed-sign-out';
import type { ContributeOAuthRequestFieldsFragment } from '@/lib/workspace/graphql/agent.generated';
import { type AgentAskWords, afterAllowOf, askLinesOf } from '@/lib/workspace/mcp/consent-words';
import { clientWhereTextOf } from '@/lib/workspace/mcp/oauth-consent';

const LINK = 'font-medium underline underline-offset-2 hover:text-foreground';

/** What to do once the agent is allowed: go back to it (or open it anew) and the word to say. */
export function AfterAllow({ words, clientName }: { words: AgentAskWords; clientName?: string | null }) {
  const { line, more } = afterAllowOf(words, clientName);
  return (
    <div className="flex flex-col gap-1" data-authorize-next="">
      <p className="text-base font-medium">{line}</p>
      {more.map((each) => (
        <p key={each} className="text-sm text-muted-foreground">
          {each}
        </p>
      ))}
    </div>
  );
}

/**
 * The ask of an agent that opens the pull request itself, or of GitRanks Build: what GitRanks will do, what it will
 * not, Allow, and what to do next, which shows before the press too. Then the small print: another account, where Allow
 * goes back to, the privacy policy and the terms.
 */
export function AgentAsk({
  requestId,
  login,
  request,
  words,
}: {
  requestId: string;
  login: string;
  request: ContributeOAuthRequestFieldsFragment;
  words: AgentAskWords;
}) {
  const { will, willNot } = askLinesOf(words);
  const clientName = request.clientName?.trim() || undefined;
  const where = clientWhereTextOf(request.clientWhere);
  const section = words === 'BUILD' ? '' : '#contribute';
  return (
    <>
      <CardContent className="flex flex-col gap-4 text-sm" data-authorize-words={words}>
        {where.warning ? (
          <p role="note" className="rounded-lg border border-warning/40 bg-warning-soft px-3.5 py-2.5 font-medium">
            {where.warning}
          </p>
        ) : null}
        <div className="flex flex-col gap-2">
          <p className="font-semibold">GitRanks will:</p>
          <ul className="flex flex-col gap-2 text-foreground/80">
            {will.map((line) => (
              <li key={line} className="flex gap-2.5">
                <CheckIcon aria-hidden="true" strokeWidth={2.4} className="mt-px size-4.5 flex-none text-positive" />
                {line}
              </li>
            ))}
          </ul>
        </div>
        {willNot ? <p className="text-foreground/80">{willNot}</p> : null}
        {request.replaces ? (
          <p className="font-medium" data-authorize="replaces">
            Connecting this disconnects {request.replaces.name}.
          </p>
        ) : null}
      </CardContent>
      <CardFooter className="flex flex-col items-stretch gap-3">
        <AuthorizeActions
          requestId={requestId}
          cancelUrl={request.cancelUrl}
          clientName={clientName}
          backLine={false}
          nextStep={false}
        >
          <AfterAllow words={words} clientName={clientName} />
          <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground" data-authorize="small-print">
            <span>
              Not @{login}? <OtherAccountButton className={LINK}>Use another GitHub account</OtherAccountButton>
            </span>
            <span>Allow goes back to {where.text}.</span>
            <Link href={`/privacy${section}`} prefetch={false} className={LINK}>
              Privacy policy
            </Link>
            <Link href={`/terms${section}`} prefetch={false} className={LINK}>
              Terms
            </Link>
          </p>
        </AuthorizeActions>
      </CardFooter>
    </>
  );
}
