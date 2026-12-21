# Layers

A folder imports only from its own layer or a lower one.

| Layer | Folders |
| --- | --- |
| 4 | `app/`, `design/`, `proxy.ts` |
| 3 | `components/` |
| 2 | `lib/`, `badge/`, `graphql/`, `auth.ts`, `auth.config.ts` |
| 1 | `utils/` |
| 0 | `types/` |

- `badge/` and `graphql/` are layer 2 because `lib` imports both.
- `scripts/check-deps.mjs` holds the order, in `pnpm lint`. No import breaks it, and there is no list of exceptions to add to. A new folder under `lib/` joins `DOMAINS` (and the list in `SKILL.md`) or `INFRASTRUCTURE` in the script.
- No import cycles, type-only ones included: what two files both read goes to a file that imports neither (`contribution-moves.types.ts`).
- Outside the layers: tooling (`next.config.ts`, `codegen.ts`, `vitest.config.mts`, `scripts/`, `guides/`) and every spec and fixture file. Specs may import upward.
- `app/**/components` is private to its route. The guard takes the first folder of the address as the route, so a page may use the parts of another page under the same folder. A component a second route needs moves to `components/<domain>` or `components/shared`.
- Infrastructure folders under `lib/` (`api`, `auth`, `cache`, `graphql`, `proxy`, `routing`, `seo`, `sitemap`, `social-card`, …) import no domain, except the three aggregators (`sitemap`, `seo`, `routing`), which may import each domain's paths, reads and proxy rules. Exceptions today: in `lib/auth/`, `light-sign-in.ts` imports the workspace paths and `auth-callbacks.ts` its grant adapter (both allowed by `scripts/check-workspace-imports.mjs`), `auth-callbacks.ts` also `lib/follow`, and `sign-out.ts` `lib/unsung-hero`. New code adds no others.
- Product folders (`workspace`, `learn`, `build`, `interviews`, `skills`, `contribute`) cross only where `scripts/check-workspace-imports.mjs` allows.

## What a client file exports

A `'use client'` file exports components and hooks; types and constants may stay beside them. Any other function that a second file needs, a spec included, lives in `lib/<domain>` (or, when only one route uses it, in that route's own `utils/`), in a file without `'use client'`. A function only its own file uses is not exported.

One exception: a hook's own module, a `.ts` file that exports a hook, may also export the functions that read, fill or clear what the hook keeps for the page: a top-level `let`, or a `Map`, `Set` or `WeakMap` created empty, that both use. `node scripts/check-client-exports.mjs` checks this in `pnpm lint`, `components/ui` aside.

## Error and loading boundaries

The root layout does not wrap the page in `Suspense`. A fallback there would stream a large hidden segment and turn every `notFound()` into a 200. With `cacheComponents` on, a page either prerenders whole or puts its own `Suspense` around the parts read per request (`scripts/check-blocking-routes.mjs` fails the build on a blocking route). So a missing `loading.tsx` is not a missing shell. The two that exist (`app/badge/builder/[[...login]]`, `app/badge/gallery`) are the only route-level fallbacks.

An `error.tsx` catches what its segment's pages and nested layouts throw, but not its own segment's layout. `app/error.tsx` catches everything no nearer boundary does, including a route group's own layout: it draws the site's header and `SiteError` (`components/workspace/shell/try-again.tsx`), since it replaces the page's layouts. `app/global-error.tsx` answers when the root layout itself throws, with its own `html` and `body`. The `@modal` slot has its own, `app/@modal/error.tsx`, so the root one is never drawn in the slot after the footer: a failed insight modal loads the address in full, which opens the post's own page. "Try again" calls Next's `retry`, which reads the segment from the server again. Every "try again" page reports what it caught to `/api/page-error` for the server's log; `notFound()` and redirects never reach a boundary.

| Route group | Error boundary (`error.tsx`) | Not found (`not-found.tsx`) |
| --- | --- | --- |
| `(learn)/learn/**` | `(learn)/error.tsx`, Learn's "try again" | the root one, except courses (`[slug]`, `%5Fmissing`), orgs and repos, which have their own |
| `(public)/learn/**` | `(public)/learn/error.tsx`, Learn's | the root one, except lessons (`[slug]`, `%5Fmissing`) |
| `(player)/learn/**` | `(player)/learn/error.tsx`, Learn's | the root one |
| `(player)/my/**` | `(player)/my/error.tsx`, a "try again" that names neither product | the root one |
| `(public)/contribute/**` | `(public)/contribute/error.tsx`, Contribute's | the root one |
| `(onboarding)/contribute/start/**` | `(onboarding)/contribute/start/error.tsx`, Contribute's | the root one |
| `(workspace)/contribute/**` | `(workspace)/contribute/error.tsx`, Contribute's | the root one |
| `(workspace)/my/**` | `(workspace)/my/error.tsx`, Contribute's; `my/issues/[id]` and `my/start` have their own "Couldn't load this issue" | the root one |
| `(pr-timeline)/contribute/pr/**` | the root one | the root one |
| `(build)`, `(build-player)` | the root one | the root one |
| `(interviews)`, `(interviews-player)` | the root one | the root one |
| `/profile/[login]/**` | the root one (`app/error.tsx`) | `profile/[login]/not-found.tsx`; Skills has its own |
| `/org/[login]` | the root one (`app/error.tsx`) | `org/[login]/not-found.tsx` |
| `/country/…/[page]`, `/language/…/[page]` | the root one (`app/error.tsx`) | their own |
| `/repo/**`, `/repos/**`, `/orgs`, `/by`, `/countries`, `/languages` | the root one (`app/error.tsx`) | the root one |
| `/package/**`, `/packages/**`, `/unsung-heroes/**`, `/insights/**` | the root one (`app/error.tsx`); the insight modal, `@modal/error.tsx`, which loads the post's own page | the root one |
| `/badge/**`, `/admin/**`, `/methodology/**`, `/follow`, `/following`, `/hero-link/**`, `/data-removed`, `/privacy`, `/terms`, `/wa/privacy`, `/` | the root one (`app/error.tsx`) | the root one |

The Learn and Contribute groups keep their own boundaries, which name the product; every other page falls back to the root one. A new route group that needs words of its own adds its `error.tsx` when it is created. An error page that reads `notFound()` as an outage, or the reverse, is a bug.
