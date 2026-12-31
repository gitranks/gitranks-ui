---
name: gitranks-architecture
description: 'Where code goes in gitranks-ui and the guards that keep it there: the placement rule, the layer order, file size and splitting, unused code. Use when adding a module, component, route or helper, deciding which folder owns something, splitting a large file, reading an environment variable, adding a redirect, a rewrite or a gate to the proxy, writing a GraphQL operation or converting a hand-written one, or when check-graphql, check-max-lines, check-knip, check-deps, check-client-exports, check-workspace-imports or check-process-env fails. Not for: visual design (gitranks-design).'
---

# gitranks-ui architecture

The placement rule decides where new code goes; the reference files say the rest, one topic each. Code that breaks the rule moves in its own PRs, never inside a logic change.

## Placement rule

- `app/` holds routes. `app/**/components` is private to its route: nothing outside that route imports it.
- `components/ui` holds the stock shadcn primitives (DESIGN.md names what of ours sits beside them). `components/shared` holds the site's own primitives and the composites more than one domain uses. `components/<domain>` holds one domain's components, or one feature's that several routes draw (`dependents`, `insight`, `newsletter`, `package-follow`, `pulse`). `components/layout` holds the site's frame: the header, the footer, the logo, the sign-in button and the legal pages' frame. `components/infra` holds what the site mounts around its pages, not in them (providers, JSON-LD, analytics, the navigation bar).
- `lib/<domain>` holds data reads, actions, paths, cache tags and pure logic. The domains: `badge`, `build`, `contribute`, `daily-updates`, `findings`, `follow`, `home`, `interviews`, `learn`, `link-token`, `newsletter`, `packages`, `profile`, `profile-share`, `rankings`, `repo`, `skills`, `unsung-hero`, `workspace`.
- A GraphQL operation is a `.gql` file in `lib/<domain>/graphql/`, typed by codegen; no document and no API type is written by hand (`references/graphql.md`).
- The other folders under `lib/` are shared infrastructure and import no domain. Three are aggregators and may import every domain's paths and reads, because their job is to list every domain's pages: `sitemap`, `seo` and `routing`.
- `utils/` holds pure, domain-free formatters. `types/` holds generated and ambient types, and the two files those read (`auth-mode.types.ts`, `typed-document-node.ts`).
- The player and question code of lessons, tests and reviews is `lib/course-kit` and `components/course-kit`: Learn, Build, Interviews and the workspace import it, and it imports no domain.
- A helper two domains need goes to a shared folder under `lib/` named for its kind (such as `lib/text`), not into one of the domains.
- The environment is read in one place. `lib/env.ts` (behind `server-only`) holds the server's variables, `lib/env.public.ts` the `NEXT_PUBLIC_*` ones, each read as a literal `process.env.<NAME>` so Next can inline it in a client bundle. Every other file calls their functions; a new variable gets a function there, keeping its default and its failure. `NODE_ENV` and `NEXT_PHASE` stay literal where they are read. The tooling files (`next.config.ts`, `codegen.ts`, `scripts/`, `guides/`, the vitest and postcss configs, `design/setup.tsx`, `lib/figma/download-icons.ts`) and specs read `process.env` themselves. The files on `scripts/process-env-ratchet.json` still read it: the sign-in and request-signing files, which move once the work on them that is handled outside this repo lands; `auth.config.ts`, which moves with them; `lib/workspace/grant/org-access.ts`, whose default is read by client and server code alike; and `lib/api/reject-wrong-origin.ts`, which came from `utils/` and has still to read it through `lib/env.public.ts`.

## Guards

All run in `pnpm lint`, so in the PR check. A new guard takes its file list from `git ls-files`, never from walking the folders.

| Guard | Fails on |
| --- | --- |
| `scripts/check-max-lines.mjs` | a source file over 500 lines (specs, fixtures, snapshots and generated types aside); the files over it today are on `scripts/max-lines-ratchet.json` with a ceiling |
| `scripts/check-knip.mjs` | an unused file or dependency; an unused export or type not on `scripts/knip-ratchet.json` |
| `scripts/check-deps.mjs` | an import from a higher layer or of a file outside the layers, a route's `components/` imported from another route (the route is the first folder of the address), a shared folder under `lib/` or the course kernel importing a domain, the workspace importing a product (Learn's `learn-links` aside), an import cycle of any length, an import that does not resolve, a folder under `lib/` the script does not know (production files, type-only imports too) |
| `scripts/check-graphql.mjs` | generated GraphQL output that is not what `pnpm codegen` writes, a `.gql` file no output reads, a document written by hand |
| `scripts/check-workspace-imports.mjs` | an import across the product folders that its `ALLOWED` list does not name |
| `scripts/check-client-exports.mjs` | a function a `'use client'` file exports that is neither a component nor a hook (`references/layers.md`, "What a client file exports") |
| `scripts/check-prerender-reads.mjs` | a read of the clock or of chance during prerender |
| `scripts/check-public.mjs` | a word this public repository must not hold (the words come from outside it) |
| `scripts/check-process-env.mjs` | a read of `process.env` outside `lib/env.ts` and `lib/env.public.ts` (tooling, specs, `NODE_ENV` and `NEXT_PHASE` aside); the files that still read it are on `scripts/process-env-ratchet.json` with the names each reads |

Each list only shrinks: an entry that no longer applies fails until it is removed.

`pnpm build` runs two more on what it built: `scripts/check-blocking-routes.mjs` (`references/layers.md`) and `scripts/check-page-cache-query.mjs`, which starts the built site on a stand-in API and fails when one visitor's query is in another's answer: a page made for an address with a query is kept (`lib/cache/page-cache-handler.cjs`) or shared while it is drawn, a page drawn for several visitors is not on the proxy's list (`lib/routing/shared-pages.ts`), or Next writes a page's address where the page cache does not read it.

## Reference files

| File | Topic |
| --- | --- |
| `references/auth.md` | who is signed in (a page, a route handler, the proxy), the answers route handlers share |
| `references/layers.md` | the layer order, what each top-level folder may import, what a client file exports, error and loading boundaries |
| `references/graphql.md` | GraphQL operations, their generated types, how to convert a domain step by step |
| `references/splitting.md` | the 500-line limit, how to split a file, move PRs and their checks |
| `references/proxy.md` | what an address answers before its page renders: the proxy's rules, sections and response policy |
