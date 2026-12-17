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
- Files that break the order today (non-spec files), which new code does not add to: 23 in `components/` and 8 in `lib/` import `app/`; 6 in `badge/` import `app/` and 4 import `components/`; one in `graphql/helpers` imports `components/`; in `utils/`, 5 import `app/`, 4 `lib/` and one `graphql/`; `types/next-auth.d.ts` imports a type from `lib/auth-providers`.
- Outside the layers: tooling (`next.config.ts`, `codegen.ts`, `vitest.config.mts`, `scripts/`, `guides/`) and every spec and fixture file. Specs may import upward.
- `app/**/components` is private to its route. A component a second route needs moves to `components/<domain>` or `components/shared`.
- Infrastructure folders under `lib/` (`auth`, `cache`, `graphql`, `routing`, `seo`, `sitemap`, `social-card`, …) import no domain, except the three aggregators (`sitemap`, `seo`, `routing`), which may import each domain's paths and reads. Exceptions today: `lib/auth/light-sign-in.ts` imports the workspace paths and session token (allowed by `scripts/check-workspace-imports.mjs`), and the root files `lib/auth-callbacks.ts` and `lib/sign-out.ts` import domains. New code adds no others.
- Product folders (`workspace`, `learn`, `build`, `interviews`, `skills`, `contribute`) cross only where `scripts/check-workspace-imports.mjs` allows.

## Error and loading boundaries

The root layout does not wrap the page in `Suspense`. A fallback there would stream a large hidden segment and turn every `notFound()` into a 200. With `cacheComponents` on, a page either prerenders whole or puts its own `Suspense` around the parts read per request (`scripts/check-blocking-routes.mjs` fails the build on a blocking route). So a missing `loading.tsx` is not a missing shell. The two that exist (`app/badge/builder/[[...login]]`, `app/badge/gallery`) are the only route-level fallbacks.

An `error.tsx` catches what its segment's pages and nested layouts throw, but not its own segment's layout. There is no `global-error.tsx`, so an error in the root layout gets Next's built-in page.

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
| `(pr-timeline)/contribute/pr/**` | none | the root one |
| `(build)`, `(build-player)` | none | the root one |
| `(interviews)`, `(interviews-player)` | none | the root one |
| `/profile/[login]/**` | none | `profile/[login]/not-found.tsx`; Skills has its own |
| `/org/[login]` | none | `org/[login]/not-found.tsx` |
| `/country/…/[page]`, `/language/…/[page]` | none | their own |
| `/repo/**`, `/repos/**`, `/orgs`, `/by`, `/countries`, `/languages` | none | the root one |
| `/package/**`, `/packages/**`, `/unsung-heroes/**`, `/insights/**` and its modal | none | the root one |
| `/badge/**`, `/admin/**`, `/methodology/**`, `/follow`, `/following`, `/hero-link/**`, `/data-removed`, `/privacy`, `/terms`, `/wa/privacy`, `/` | none | the root one |

Today only the Learn and Contribute groups have an error boundary. A thrown read anywhere else, which covers most public pages, shows Next's built-in error page instead of the site's header and a way back. A new route group decides its boundary when it is created. An error page that reads `notFound()` as an outage, or the reverse, is a bug.
