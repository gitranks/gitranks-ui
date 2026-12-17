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
