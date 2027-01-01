import { CheckIcon, XIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

import {
  AuthorizeActions,
  AuthorizeCancel,
  AuthorizeReviewSignIn,
  AuthorizeSignIn,
  AuthorizeSignInAgain,
} from './authorize-actions';
import { AuthorizeBuildNextStep, AuthorizeDocsLine, AuthorizeNextStep } from './authorize-next-step';
import { AfterAllow, AgentAsk, AgentAskLead } from './authorize-words';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ManagedSignOut } from '@/components/workspace/setup/managed-sign-out';
import {
  MANAGED_ACCOUNT_TITLE,
  managedAccountText,
  NO_PROFILE_TITLE,
  SETTING_UP_TITLE,
  SETUP_FAILED_TITLE,
} from '@/components/workspace/setup/setting-up';
import { SettingUpAutoRefresh } from '@/components/workspace/setup/setting-up-refresh';
import { LearnSetupRefresh } from '@/components/workspace/setup/setup-refresh';
import { SetupRetry } from '@/components/workspace/setup/setup-retry';
import { BUILD_AGENT_VARIANT } from '@/lib/build/start';
import { HOW_CONTRIBUTE_WORKS } from '@/lib/contribute/start-ways';
import type { ContributeSetupState } from '@/lib/workspace/contribute.types';
import type {
  ContributeOAuthRequestFieldsFragment,
  ContributeOAuthRequestQuery,
} from '@/lib/workspace/graphql/agent.generated';
import { opensPullRequestsItself } from '@/lib/workspace/mcp/consent-words';
import {
  AGENT_CAN,
  AGENT_CANNOT,
  authorizeHrefOf,
  authorizeReviewHrefOf,
  clientNameOf,
  clientWhereTextOf,
  productNameOf,
  REVIEW_SIGN_IN_SHOWN,
  reachesContribute,
  waitingLineOf,
} from '@/lib/workspace/mcp/oauth-consent';
import { MCP_DOCS_PATH, settingsPathOf } from '@/lib/workspace/paths';
import type { AuthMode } from '@/types/auth-mode.types';

/** What the consent page shows: one state per variant of the copy. */
export type AuthorizeState =
  /** No session: the sign-in first, back to this page. */
  | { kind: 'signed-out'; requestId: string }
  /** Signed out, on the directory reviewers' sign-in (`&review=1`): username and password, no session. */
  | { kind: 'review-sign-in'; requestId: string }
  /**
   * Signed in, in a session from before the sign-in kept GitHub's node id, and GitRanks has no profile yet: through
   * GitHub's sign-in once more, which asks nothing of someone who agreed already, and back here to allow.
   */
  | { kind: 'sign-in-again'; requestId: string; login: string; authMode: AuthMode }
  /** Signed in, and the request waits for Allow, which also finishes Contribute's setup (the API stamps it). */
  | { kind: 'pending'; requestId: string; login: string; request: ContributeOAuthRequestFieldsFragment }
  /** The preview, and this account is not on it: Cancel alone. */
  | { kind: 'not-open'; requestId: string; request?: ContributeOAuthRequestFieldsFragment }
  /** A new account the sign-in could not name, read for the first time now: Refresh and Cancel; the page reads itself again. */
  | { kind: 'setting-up'; requestId: string }
  /**
   * Launched, and GitRanks has no profile of the account, nor is one on its way: Cancel alone; `failed`, its first read
   * failed: Try again and Cancel.
   */
  | { kind: 'no-profile'; requestId: string; failed?: boolean }
  /** A company-managed GitHub account: why it can't be used, Sign out and Cancel. */
  | { kind: 'managed'; requestId: string }
  /** Allowed already: what to ask the agent. */
  | { kind: 'approved'; requestId: string; request: ContributeOAuthRequestFieldsFragment }
  /** Unknown, expired or used, or a link without a request. */
  | { kind: 'expired' }
  /** The request could not be read now. */
  | { kind: 'unavailable'; requestId: string };

/** What the API answered for the consent page: the request, and whether Contribute is launched. */
export type AuthorizeRead = ContributeOAuthRequestQuery;

/** The signed-in viewer's state for one request, from the API's one read. */
export function authorizeStateFor(read: AuthorizeRead, requestId: string, login: string): AuthorizeState {
  const { contributeOAuthRequest: request, contributeOpen } = read;
  // Null: Contribute is hidden from this account: no profile here (launched), or off the preview.
  if (!request) return { kind: contributeOpen ? 'no-profile' : 'not-open', requestId };
  if (request.status === 'EXPIRED') return { kind: 'expired' };
  if (request.status === 'APPROVED') return { kind: 'approved', requestId, request };
  if (!request.previewAllowed) return { kind: 'not-open', requestId, request };
  return { kind: 'pending', requestId, login, request };
}

/** A company-managed GitHub account's login holds a `_`, which no other login may. */
const isManagedLogin = (login: string) => login.includes('_');

/**
 * The sign-in once more, for a request hidden from a session that does not hold GitHub's node id. Null when it would not
 * help: the request was read, the session holds the id, the person has just been through it (`again`), or the account is
 * company-managed.
 */
export function authorizeSignInAgainOf(
  read: AuthorizeRead,
  requestId: string,
  session: { login: string; hasNodeId: boolean; authMode: AuthMode; again: boolean },
): Extract<AuthorizeState, { kind: 'sign-in-again' }> | null {
  const { login, hasNodeId, authMode, again } = session;
  if (read.contributeOAuthRequest || hasNodeId || again || isManagedLogin(login)) return null;
  return { kind: 'sign-in-again', requestId, login, authMode };
}

/**
 * A hidden state by where the account's setup stands. Off the preview: setting up while the first read of an account on
 * its list is on its way, else as it is. No profile: setting up while its first read is on its way, and when
 * nothing is left to set up (the profile landed between the reads: the page's next read asks to allow); `failed` once
 * that read failed (Try again); not read, as it is; a company-managed account, why it can't be used.
 */
export function authorizeWithSetup(
  state: Extract<AuthorizeState, { kind: 'no-profile' | 'not-open' }>,
  setup: ContributeSetupState,
): AuthorizeState {
  if (state.kind === 'not-open') {
    return setup === 'setting-up' ? { kind: 'setting-up', requestId: state.requestId } : state;
  }
  if (setup === 'failed') return { ...state, failed: true };
  if (setup === 'removed') return state;
  if (setup === 'managed') return { kind: 'managed', requestId: state.requestId };
  return { kind: 'setting-up', requestId: state.requestId };
}

const LINK = 'font-semibold text-link hover:underline';

function Frame({
  title,
  text,
  product = productNameOf(null),
  children,
}: {
  title: string;
  text?: ReactNode;
  /** The product that asks, by name. */
  product?: string;
  children?: ReactNode;
}) {
  return (
    <Card className="w-full gap-5 rounded-2xl" data-authorize-card>
      <CardHeader className="gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-primary">{product}</span>
        <CardTitle>
          <h1 className="text-2xl leading-tight font-bold text-balance">{title}</h1>
        </CardTitle>
        {text ? (
          <CardDescription className="text-base leading-normal text-foreground/80">{text}</CardDescription>
        ) : null}
      </CardHeader>
      {children}
    </Card>
  );
}

/**
 * "How it works": three numbered lines, each led by its first sentence. Allow finishes Contribute's setup, so these are
 * the setup's own lines (`HOW_CONTRIBUTE_WORKS`): who does the work, that the person approves every pull request, and
 * the full issues a day.
 */
function HowItWorks() {
  return (
    <section className="flex flex-col gap-3 rounded-xl bg-muted/50 p-4" data-authorize-how="">
      <h2 className="m-0 text-base font-semibold">How it works</h2>
      <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
        {HOW_CONTRIBUTE_WORKS.map(({ lead, rest }, index) => (
          <li key={lead} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="inline-flex size-6 flex-none items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
            >
              {index + 1}
            </span>
            <span className="text-sm">
              <strong className="font-semibold">{lead}</strong>
              {rest ? ` ${rest}` : null}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** What the agent can do on Contribute, and can't. An agent that asks for Build is told what it does there instead. */
function ContributeTerms() {
  return (
    <>
      <HowItWorks />
      <div className="flex flex-col gap-2">
        <p className="font-semibold">It will be able to:</p>
        <ul className="flex flex-col gap-2 text-foreground/80">
          {AGENT_CAN.map((line) => (
            <li key={line} className="flex gap-2.5">
              <CheckIcon aria-hidden="true" strokeWidth={2.4} className="mt-px size-4.5 flex-none text-positive" />
              {line}
            </li>
          ))}
        </ul>
      </div>
      <p className="flex gap-2.5 text-foreground/80">
        <XIcon aria-hidden="true" strokeWidth={2.4} className="mt-px size-4.5 flex-none text-muted-foreground" />
        {AGENT_CANNOT}
      </p>
    </>
  );
}

/** The signed-in ask: who asks, as whom, how it works, what it can and can't do, Allow and Cancel. */
function PendingCard({
  requestId,
  login,
  request,
}: {
  requestId: string;
  login: string;
  request: ContributeOAuthRequestFieldsFragment;
}) {
  const named = clientNameOf(request);
  if (opensPullRequestsItself(request)) {
    return (
      <Frame
        product={productNameOf(request)}
        title={`Connect ${named ?? 'your tool'} to ${productNameOf(request)}`}
        text={<AgentAskLead login={login} />}
      >
        <AgentAsk requestId={requestId} request={request} />
      </Frame>
    );
  }
  const where = clientWhereTextOf(request.clientWhere);
  const waiting = reachesContribute(request) ? waitingLineOf(request.waiting) : null;
  const product = productNameOf(request);
  return (
    <Frame
      product={product}
      title={`Connect ${named ?? 'your agent'} to ${product}`}
      text={
        <>
          {named ? `${named} (calls itself that · goes back to ${where.text})` : `An app (goes back to ${where.text})`}{' '}
          asks to work on {product.replace(/^GitRanks /, '')} as{' '}
          <strong className="font-semibold text-foreground">@{login}</strong>.
        </>
      }
    >
      <CardContent className="flex flex-col gap-4 text-sm">
        {where.warning ? (
          <p role="note" className="rounded-lg border border-warning/40 bg-warning-soft px-3.5 py-2.5 font-medium">
            {where.warning}
          </p>
        ) : null}
        {reachesContribute(request) ? (
          <ContributeTerms />
        ) : (
          <p className="text-foreground/80" data-authorize-build-terms>
            {BUILD_AGENT_VARIANT.about(named ?? 'Your agent')}
          </p>
        )}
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
          clientName={named ?? undefined}
          next={reachesContribute(request) ? 'contribute' : 'build'}
        >
          <p className="text-sm text-muted-foreground">
            You can disconnect it any time on the{' '}
            <Link href={settingsPathOf('own-agent')} prefetch={false} className={LINK}>
              Agent tab
            </Link>
            .
          </p>
          {waiting ? (
            <p className="text-sm text-muted-foreground" data-authorize="waiting">
              {waiting}
            </p>
          ) : null}
        </AuthorizeActions>
      </CardFooter>
    </Frame>
  );
}

/**
 * The consent page of an agent's sign-in to the MCP server, one card per state: the sign-in, the ask, the account being
 * set up, no profile, not open yet (the preview), allowed already, expired, or not readable now. No state is a dead
 * end: each one that can't go on says where the setup help is, and allowed already says what to ask the agent.
 */
export function AuthorizeScreen({ state }: { state: AuthorizeState }) {
  switch (state.kind) {
    case 'pending':
      return <PendingCard requestId={state.requestId} login={state.login} request={state.request} />;
    case 'signed-out':
      return (
        <Frame
          title="Sign in with GitHub to connect your agent"
          text="Your agent wants to connect to GitRanks. Sign in, then you come back here to allow it. GitHub shares your public profile and email, and no access to your repositories."
        >
          <CardFooter className="flex flex-col items-start gap-4">
            <AuthorizeSignIn requestId={state.requestId} />
            {REVIEW_SIGN_IN_SHOWN ? (
              <p className="text-sm text-muted-foreground">
                Reviewing this app for a directory?{' '}
                <Link
                  href={authorizeReviewHrefOf(state.requestId)}
                  prefetch={false}
                  className={LINK}
                  data-authorize="review-link"
                >
                  Use the review sign-in
                </Link>
              </p>
            ) : null}
          </CardFooter>
        </Frame>
      );
    case 'sign-in-again':
      return (
        <Frame title="Checking your GitHub account" text="GitHub brings you straight back here to allow your agent.">
          <CardFooter className="flex flex-col items-start gap-4">
            <AuthorizeSignInAgain requestId={state.requestId} login={state.login} authMode={state.authMode} />
          </CardFooter>
        </Frame>
      );
    case 'review-sign-in':
      return (
        <Frame
          title="Review sign-in"
          text="For app directory reviewers: sign in with the review account you were given. It connects the app to GitRanks Contribute's review account, nothing else."
        >
          <CardFooter className="flex flex-col items-stretch gap-4">
            <AuthorizeReviewSignIn requestId={state.requestId}>
              <p className="text-sm text-muted-foreground">
                Not a reviewer?{' '}
                <Link href={authorizeHrefOf(state.requestId)} prefetch={false} className={LINK}>
                  Sign in with GitHub instead
                </Link>
              </p>
            </AuthorizeReviewSignIn>
          </CardFooter>
        </Frame>
      );
    case 'not-open':
      return (
        <Frame
          product={productNameOf(state.request)}
          title={`${productNameOf(state.request).replace(/^GitRanks /, '')} isn't open for your account yet`}
          text={`${productNameOf(state.request)} is in preview, so your agent can't connect to it yet.`}
        >
          <CardFooter className="flex flex-col items-start gap-4">
            <AuthorizeCancel requestId={state.requestId} cancelUrl={state.request?.cancelUrl} />
            <AuthorizeDocsLine contact build={!!state.request && !reachesContribute(state.request)} />
          </CardFooter>
        </Frame>
      );
    case 'setting-up':
      return (
        <Frame
          title={SETTING_UP_TITLE}
          text="GitRanks is reading your GitHub profile for the first time. This takes about a minute; then you can allow your agent here. This page updates by itself."
        >
          <CardFooter className="flex flex-wrap gap-2.5">
            <LearnSetupRefresh />
            <AuthorizeCancel requestId={state.requestId} />
            <SettingUpAutoRefresh />
          </CardFooter>
        </Frame>
      );
    case 'no-profile':
      if (state.failed) {
        return (
          <Frame
            title={SETUP_FAILED_TITLE}
            text="GitRanks could not read your GitHub profile, so your agent can't connect yet. Try again: it takes about a minute, then you can allow your agent here."
          >
            <CardFooter className="flex flex-wrap items-start gap-2.5">
              <SetupRetry />
              <AuthorizeCancel requestId={state.requestId} />
            </CardFooter>
          </Frame>
        );
      }
      return (
        <Frame
          title={NO_PROFILE_TITLE}
          text="GitRanks does not read your GitHub account, so Contribute is not open to it and your agent can't connect."
        >
          <CardFooter className="flex flex-col items-start gap-4">
            <AuthorizeCancel requestId={state.requestId} />
            <AuthorizeDocsLine contact />
          </CardFooter>
        </Frame>
      );
    case 'managed':
      return (
        <Frame title={MANAGED_ACCOUNT_TITLE} text={managedAccountText('Contribute')}>
          <CardFooter className="flex flex-wrap gap-2.5">
            <ManagedSignOut />
            <AuthorizeCancel requestId={state.requestId} />
          </CardFooter>
        </Frame>
      );
    case 'approved':
      if (opensPullRequestsItself(state.request)) {
        return (
          <Frame
            product={productNameOf(state.request)}
            title="Already allowed"
            text={`${clientNameOf(state.request) ?? 'Your tool'} is connected. If it asks you to sign in again, do so.`}
          >
            <CardFooter>
              <AfterAllow lead="Now" clientName={clientNameOf(state.request)} />
            </CardFooter>
          </Frame>
        );
      }
      return (
        <Frame
          product={productNameOf(state.request)}
          title="Already allowed"
          text={`You allowed ${clientNameOf(state.request) ?? 'this app'} already. Go back to it: it is connected, or it starts the sign-in again.`}
        >
          <CardFooter className="flex flex-col items-stretch">
            {reachesContribute(state.request) ? (
              <AuthorizeNextStep clientName={clientNameOf(state.request) ?? undefined} />
            ) : (
              <AuthorizeBuildNextStep />
            )}
          </CardFooter>
        </Frame>
      );
    case 'expired':
      return (
        <Frame
          title="This sign-in has expired"
          text={
            <>
              Start again from your agent: it opens a new one. Setting it up?{' '}
              <Link href={MCP_DOCS_PATH} prefetch={false} className={LINK}>
                The MCP docs
              </Link>{' '}
              show each agent&apos;s setup.
            </>
          }
        />
      );
    case 'unavailable':
      return (
        <Frame
          title="We can't read this sign-in right now"
          text="Reload the page in a minute, or cancel and start again from your agent."
        >
          <CardFooter className="flex flex-col items-start gap-4">
            <AuthorizeCancel requestId={state.requestId} />
            <AuthorizeDocsLine contact />
          </CardFooter>
        </Frame>
      );
  }
}
