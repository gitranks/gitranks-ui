import { CheckIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { plainButton } from './connect-styles';
import { MakeNewToken, REPLACE_NOTE } from './token-ready';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ContributeMcpToken } from '@/lib/workspace/contribute.types';
import { MCP_TOKEN_NAME_MAX, MCP_TOKENS_MAX } from '@/lib/workspace/mcp/token';
import { settingsPathOf } from '@/lib/workspace/paths';

/** The token's name, as the Agent tab lists it: the client and the OS until the user writes their own. */
export function TokenNameField({
  id,
  value,
  onChange,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (name: string) => void;
  disabled: boolean;
}) {
  return (
    <label htmlFor={`${id}-token-name`} className="flex w-full max-w-sm flex-col gap-1 text-sm" data-token-name="">
      <span className="font-medium">Token name</span>
      <Input
        id={`${id}-token-name`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={MCP_TOKEN_NAME_MAX}
        disabled={disabled}
        className="h-10 rounded-lg text-sm"
      />
    </label>
  );
}

/** Step 2 with a token, before there is one: what the agent may do with it, its name, and the button that makes it. */
export function CreateToken({
  nameField,
  onCreate,
  working,
  full,
  revokedOnly,
}: {
  nameField: ReactNode;
  onCreate: () => void;
  working: boolean;
  full: boolean;
  revokedOnly: boolean;
}) {
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="max-w-2xl text-sm text-foreground/80">
        Your agent connects to GitRanks with this token, as you: it finds issues, starts one, follows your pull requests
        and can change your GitRanks settings. The token gives no access to your GitHub account and can&apos;t spend
        anything, and you can revoke it on the Agent tab.
      </p>
      {full ? null : nameField}
      <Button
        type="button"
        size="lg"
        onClick={onCreate}
        disabled={working || full}
        className="min-h-12 flex-none px-5.5 text-base font-semibold"
      >
        {working ? 'Creating…' : 'Create a GitRanks token'}
      </Button>
      <span className="text-xs text-muted-foreground">
        {revokedOnly ? (
          <>We list it on the Agent tab by this name.</>
        ) : full ? (
          <>
            You have {MCP_TOKENS_MAX} live tokens.{' '}
            <Link href={settingsPathOf('own-agent')} prefetch={false} className="font-semibold text-link">
              Revoke one on the Agent tab
            </Link>{' '}
            to create another.
          </>
        ) : (
          <>
            We list it on the Agent tab by this name. Creating a token never revokes the others: up to {MCP_TOKENS_MAX}{' '}
            stay live.
          </>
        )}
      </span>
    </div>
  );
}

/** Step 2 with a token, done: the token made here, or the live one the user came back to. */
export function TokenAdded({
  name,
  connected,
  shown,
  pending,
  working,
  onReopen,
  onReplace,
}: {
  name: string;
  connected: boolean;
  shown: string | null;
  pending?: ContributeMcpToken;
  working: boolean;
  onReopen: () => void;
  onReplace: () => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-2.5 text-sm">
          <CheckIcon aria-hidden="true" className="size-4.5 flex-none text-positive" strokeWidth={2.6} />
          {connected ? (
            <span>
              <span className="font-semibold">{name} is connected</span> with your token.
            </span>
          ) : shown ? (
            <span>
              <span className="font-semibold">Token created</span> and GitRanks added to {name}
            </span>
          ) : (
            <span>
              <span className="font-semibold">Your token is live</span>
              {pending ? (
                <>
                  {' '}
                  ({pending.name}, <span className="font-mono">gr_…{pending.last4}</span>)
                </>
              ) : null}
              , and your agent hasn&apos;t called with it yet
            </span>
          )}
        </span>
        {connected ? null : shown ? (
          <Button type="button" variant="outline" onClick={onReopen} className={plainButton}>
            Show the setup again
          </Button>
        ) : (
          <MakeNewToken onReplace={onReplace} pending={working} />
        )}
      </div>
      {shown || connected ? null : (
        <span className="text-xs text-muted-foreground">We showed it only once. {REPLACE_NOTE}</span>
      )}
    </div>
  );
}
