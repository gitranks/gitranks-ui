import { prefersMarkdown } from './accept-markdown';
import { contributeLedgerOpen } from './ledger-gate';
import { prTimelineGateOf } from './pr-timeline-gate';
import { ALL, markdownCopy, type PageHeaders, READ, rule, type Section } from '@/lib/proxy/rules';
import { hasSession } from '@/lib/proxy/session';
import { CONTRIBUTE_LANDING_MARKDOWN_ROUTE } from '@/lib/workspace/api-paths';
import {
  isAuthorizePath,
  isContributeFlowPath,
  isContributePath,
  isFairUseAnswerPath,
  isLandingPath,
  isLedgerPath,
  isMaintainersPath,
  isOpenAtLaunchPath,
} from '@/lib/workspace/path-matchers';
import { AGENTS_DOC_PATH, CONTRIBUTE_LANDING_MARKDOWN_PATH } from '@/lib/workspace/paths';
import {
  isPrTimelinePath,
  prTimelineMarkdownPath,
  prTimelineRouteOf,
  prTimelineRoutePathOf,
} from '@/lib/workspace/pr-timeline-path';
import { contributeOpen, requestContributeAccess } from '@/lib/workspace/preview-gate';
import { accessStateOf } from '@/lib/workspace/proxy-rules';

const markdownLinkOf = (path: string) => `<${path}>; rel="alternate"; type="text/markdown"`;

/** Every answer that serves the landing says where its Markdown for agents is, and that it differs by `Accept`. */
const LANDING_HEADERS: PageHeaders = { Link: markdownLinkOf(AGENTS_DOC_PATH), Vary: 'Accept' };

/**
 * The pages open whoever sees Contribute: the ledger (its own switch), the timelines (their own gate), the page for
 * maintainers, and the agent sign-in's consent page, which tells a visitor off the preview so itself.
 */
const isApartFromPreview = (pathname: string) =>
  isLedgerPath(pathname) || isPrTimelinePath(pathname) || isMaintainersPath(pathname) || isAuthorizePath(pathname);

/** The pages that say themselves why an account can't go on: the landing, and the flow's steps, which keep their answers. */
const saysInPlace = (pathname: string) => isLandingPath(pathname) || isContributeFlowPath(pathname);

/** Contribute's addresses, but for a fair-use message's answer page, which is asked about as the pages under `/my` are. */
export const contributeSection: Section = {
  name: 'contribute',
  claims: ({ pathname }) =>
    (isContributePath(pathname) && !isFairUseAnswerPath(pathname)) || pathname === CONTRIBUTE_LANDING_MARKDOWN_PATH,
  rules: [
    markdownCopy("the landing's Markdown copy", ({ pathname }) =>
      pathname === CONTRIBUTE_LANDING_MARKDOWN_PATH ? CONTRIBUTE_LANDING_MARKDOWN_ROUTE : null,
    ),
    // Asked signed out, before anything renders. Shown goes on to the one cached page, a renamed repository to the
    // address it has now. A shown page says where its Markdown twin is. The short address the footer links is its own
    // route handler, outside every gate.
    rule({
      name: "a pull request's timeline: its page, its Markdown twin and its picture",
      methods: READ,
      match({ pathname }) {
        const timeline = prTimelineRouteOf(pathname);
        return timeline && timeline.kind !== 'short' ? timeline : null;
      },
      async ask(timeline) {
        const gate = await prTimelineGateOf(timeline.pr);
        if (gate.kind === 'missing') return { kind: 'missing' };
        if (gate.kind === 'redirect') {
          return { kind: 'moved', path: prTimelineRoutePathOf(timeline, gate.path), status: 307, keepSearch: true };
        }
        if (!gate.confirmed || timeline.kind !== 'page') return { kind: 'page' };
        return { kind: 'page', headers: { Link: markdownLinkOf(prTimelineMarkdownPath(timeline.pr)) } };
      },
    }),
    // Open, it goes on as any public page. Closed, a visitor without a session gets the 404, and a signed-in one goes on
    // to the page, which asks the API whether they are on its list.
    rule({
      name: 'the ledger, by its own switch',
      methods: ALL,
      match: ({ pathname }) => (isLedgerPath(pathname) ? pathname : null),
      ask: async (_pathname, request) =>
        (await contributeLedgerOpen(Date.now())) || hasSession(request) ? { kind: 'page' } : { kind: 'missing' },
    }),
    // Contribute is open only to signed-in accounts the API lets in. Once it is launched, the landing, the MCP docs, the
    // questions, the page for a client with no terminal and the flow's steps are open to everyone.
    rule({
      name: 'who Contribute is open to',
      methods: ALL,
      match: ({ pathname }) => (isContributePath(pathname) && !isApartFromPreview(pathname) ? pathname : null),
      async ask(pathname, request) {
        if (isOpenAtLaunchPath(pathname) && (await contributeOpen(Date.now()))) return { kind: 'page' };
        const access = await requestContributeAccess(request);
        if (access !== 'hidden' && saysInPlace(pathname)) return { kind: 'page' };
        return accessStateOf(access, request.nextUrl);
      },
    }),
    rule({
      name: 'the landing in Markdown, for an agent that asks for it at least as much as HTML',
      methods: READ,
      match: ({ pathname }, request) =>
        isLandingPath(pathname) && prefersMarkdown(request.headers.get('accept')) ? AGENTS_DOC_PATH : null,
      after: (path) => ({ kind: 'show', path, cache: 'no-cache-vary-accept' }),
    }),
    rule({
      name: "the landing's headers",
      methods: ALL,
      match: ({ pathname }) => (isLandingPath(pathname) ? LANDING_HEADERS : null),
      after: (headers) => ({ kind: 'page', headers }),
    }),
  ],
};
