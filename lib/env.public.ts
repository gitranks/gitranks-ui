/*
 * The environment a browser may see: `NEXT_PUBLIC_*` names, inlined by Next at build time wherever this module is
 * bundled, so each is read here as a literal `process.env.<NAME>`. Safe on the client and the server alike; the
 * server's own names are in `env.ts`.
 */

/** The site's own origin as configured (`https://gitranks.com`), unchanged; undefined when not set. */
export const publicSiteUri = (): string | undefined => process.env.NEXT_PUBLIC_URI;

/**
 * The switches `CONTENT_ENGINE_HOLD` holds: what is merged, and waits for one common release. By name; `env.public.spec.ts`
 * fails for a variable of `env.ts` or this file that is neither here nor on its list of those never held.
 */
export const HELD_SWITCHES = [
  'NEXT_PUBLIC_VISIT_REPORTS',
  'NEXT_PUBLIC_NEWSLETTER',
  'FOLLOW_PROMPTS',
  'FINDINGS_PAGES',
] as const;

type Hold = { CONTENT_ENGINE_HOLD?: string; NEXT_PUBLIC_CONTENT_ENGINE_HOLD?: string };

/**
 * Whether `CONTENT_ENGINE_HOLD` is set: `on`, or any other value, since a slip must not release anything
 * (`scripts/say-content-hold.mjs` says so in the build's log). Held by the build or by the running site is held:
 * `next.config.ts` writes the build's value into the pages' script as `NEXT_PUBLIC_CONTENT_ENGINE_HOLD`, for a browser has no
 * other, and the server reads its own too.
 */
export const contentHeld = (
  hold: Hold = {
    CONTENT_ENGINE_HOLD: process.env.CONTENT_ENGINE_HOLD,
    NEXT_PUBLIC_CONTENT_ENGINE_HOLD: process.env.NEXT_PUBLIC_CONTENT_ENGINE_HOLD,
  },
): boolean => Boolean(hold.CONTENT_ENGINE_HOLD || hold.NEXT_PUBLIC_CONTENT_ENGINE_HOLD);

/** The value of a switch on `HELD_SWITCHES`: none while `CONTENT_ENGINE_HOLD` is set. */
export const unlessHeld = (_name: (typeof HELD_SWITCHES)[number], value: string | undefined): string | undefined =>
  contentHeld() ? undefined : value;

/** What the site reports of a visit, each its own switch. */
export type VisitReportKind = 'visits' | 'actions';

/**
 * `NEXT_PUBLIC_VISIT_REPORTS`, a comma-separated list: `visits`, how a visit began (`components/infra/visit-tracker.tsx`), and
 * `actions`, what brought a sign-up, a connected agent and a new badge (`lib/tracking/request-touch.ts`), which needs `visits`.
 * Unset, only the tag of a post's link is counted (`app/components/cta-click-tracker.tsx`). Read when the site is built,
 * so a page, its script and the route it reports to always agree.
 */
export const visitReportsOn = (kind: VisitReportKind): boolean => {
  const named = (unlessHeld('NEXT_PUBLIC_VISIT_REPORTS', process.env.NEXT_PUBLIC_VISIT_REPORTS) ?? '')
    .split(',')
    .map((name) => name.trim());
  return named.includes('visits') && named.includes(kind);
};

/** Who the weekly email is offered to: nobody, signed-in people alone, or everyone. */
export type NewsletterAudience = 'off' | 'signed_in' | 'all';

/**
 * `NEXT_PUBLIC_NEWSLETTER`: `signed_in` or `all`; unset or anything else, `off`, and the site draws nothing of the
 * weekly email. Read when the site is built, so a page, its script and the routes behind it always agree.
 */
export const newsletterAudience = (): NewsletterAudience => {
  const value = unlessHeld('NEXT_PUBLIC_NEWSLETTER', process.env.NEXT_PUBLIC_NEWSLETTER)?.trim();
  return value === 'signed_in' || value === 'all' ? value : 'off';
};
