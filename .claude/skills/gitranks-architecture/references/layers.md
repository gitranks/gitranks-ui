# Layers

A folder imports only from its own layer or a lower one.

| Layer | Folders |
| --- | --- |
| 4 | `app/`, `design/`, `proxy.ts` |
| 3 | `components/` |
| 2 | `lib/`, `badge/`, `graphql/`, `auth.ts`, `auth.config.ts` |
| 1 | `utils/` |
| 0 | `types/` |

- `badge/` and `graphql/` are layer 2 because `lib` imports both. Today a few files break the order (`graphql/helpers` and four `badge/` files import `components`; some `components/` and `lib/` files import `app/`); new code does not add to them.
- Outside the layers: tooling (`next.config.ts`, `codegen.ts`, `vitest.config.mts`, `scripts/`, `guides/`) and every spec and fixture file. Specs may import upward.
- `app/**/components` is private to its route. A component a second route needs moves to `components/<domain>` or `components/shared`.
- Infrastructure folders under `lib/` (`auth`, `cache`, `graphql`, `routing`, `seo`, `sitemap`, `social-card`, …) import no domain, except the three aggregators (`sitemap`, `seo`, `routing`), which may import each domain's paths and reads. One file breaks it today (`lib/auth/light-sign-in.ts` imports a domain's path); new code does not add to it.
- Product folders (`workspace`, `learn`, `build`, `interviews`, `skills`, `contribute`) cross only where `scripts/check-workspace-imports.mjs` allows.
