import type { NextRequest } from 'next/server';

/*
 * The proxy's rules as data. A domain declares what its addresses answer in its own `proxy-rules.ts`, as a section of
 * rules; `lib/routing/proxy-sections.ts` lists the sections; `routeStateOf` finds the one answer of a request, and
 * `respond` (`./respond`) alone turns it into a response. Nothing here knows a domain or an address.
 */

/** Headers a passing page asks for; `Vary` is added to what the response already varies by, the others are set. */
export type PageHeaders = Partial<Record<'Link' | 'X-Robots-Tag' | 'Vary', string>>;

/** What the response of another route shown at this address says to caches. */
type RewriteCache =
  /** Nothing: the route sets its own headers (the Markdown copies). */
  | 'route'
  /** `private, no-store`: the answer is one person's. */
  | 'no-store'
  /** `private, no-cache` and `Vary: Accept`: the address answers something else to another `Accept`. */
  | 'no-cache-vary-accept'
  /** As a passing page: the response policy decides. */
  | 'session';

/** What an address answers. */
export type RouteState =
  /** Go on to the page. */
  | { kind: 'page'; headers?: PageHeaders }
  /** A real 404: the site's own, or the section's 404 page at `path`. `store`: the same for everyone. */
  | { kind: 'missing'; path?: string; store?: true }
  /**
   * The page's own "removed" (410) or "paused" (503) view. `retryAfter`: when a paused one may be asked for again, in
   * seconds; an hour when it is left out.
   */
  | { kind: 'gone'; path: string; status: 410 | 503; retryAfter?: number }
  /** Another address; `keepSearch` carries the request's query along. `store`: the same for everyone. */
  | { kind: 'moved'; path: string; status: 307 | 308; keepSearch: boolean; store?: true }
  /** Another route's answer at this address. `headers`: what it asks for as a passing page does, with `session` alone. */
  | { kind: 'show'; path: string; cache: RewriteCache; headers?: PageHeaders };

/** The methods a rule answers: every one, or those named. */
export const ALL = 'all';
/** The methods that read a page. A form's POST goes to the page itself. */
export const READ: readonly string[] = ['GET', 'HEAD'];

/** The answer of an address that has a rule's shape and can name nothing. */
export type Invalid = { invalid: RouteState };

/** One rule of a section: `match`, then `ask`, then `after`. */
type RouteRule<Target> = {
  name: string;
  methods: typeof ALL | readonly string[];
  /**
   * What the address names, or null when the rule has nothing to say about it. It reads the address, the headers and
   * the cookies only.
   */
  match(url: URL, request: NextRequest): Target | Invalid | null;
  /** Asks the API. It never rejects: each gate catches its own failed read and decides what that answers. */
  ask?(target: Target, request: NextRequest): Promise<RouteState>;
  /** The answer that needs no read, once `ask` (when there is one) let the request go on. */
  after?(target: Target, request: NextRequest): RouteState;
};

/** A rule with its target's type closed over, so rules of different targets share one list. */
export type Rule = { name: string; answer(request: NextRequest): Promise<RouteState | null> };

const isInvalid = (matched: unknown): matched is Invalid =>
  typeof matched === 'object' && matched !== null && 'invalid' in matched;

type Step = () => RouteState | null | undefined | Promise<RouteState | null | undefined>;

/**
 * The first answer that is not `page`, or `page` with the headers of every one that was (a later header replaces an
 * earlier one of its name).
 */
async function firstAnswerOf(steps: readonly Step[]): Promise<RouteState> {
  let headers: PageHeaders = {};
  for (const step of steps) {
    const state = await step();
    if (!state) continue;
    if (state.kind !== 'page') return state;
    headers = { ...headers, ...state.headers };
  }
  return { kind: 'page', headers };
}

/** Writes a rule. */
export const rule = <Target>({ name, methods, match, ask, after }: RouteRule<Target>): Rule => ({
  name,
  async answer(request) {
    if (methods !== ALL && !methods.includes(request.method)) return null;
    const target = match(request.nextUrl, request);
    if (target === null) return null;
    if (isInvalid(target)) return target.invalid;
    return firstAnswerOf([() => ask?.(target, request), () => after?.(target, request)]);
  },
});

/**
 * A page's Markdown copy, for agents, at the page's address with `.md`: answered by its route handler at `routeOf`,
 * which follows the page's own gate and sets its own headers.
 */
export const markdownCopy = (name: string, routeOf: (url: URL) => string | null): Rule =>
  rule<string>({ name, methods: ALL, match: routeOf, after: (path) => ({ kind: 'show', path, cache: 'route' }) });

/** One domain's rules, and the addresses they are about: no address is owned by two sections. */
export type Section = { name: string; owns(url: URL): boolean; rules: readonly Rule[] };

const answerOfRules = (rules: readonly Rule[], request: NextRequest) =>
  firstAnswerOf(rules.map((one) => () => one.answer(request)));

/**
 * What a request's address answers: the global rules first, then the rules of the one section that owns it, each in
 * its order. An address no section owns is a page.
 */
export async function routeStateOf(
  request: NextRequest,
  globalRules: readonly Rule[],
  sections: readonly Section[],
): Promise<RouteState> {
  const state = await answerOfRules(globalRules, request);
  if (state.kind !== 'page') return state;
  const section = sections.find(({ owns }) => owns(request.nextUrl));
  return section ? answerOfRules(section.rules, request) : state;
}
