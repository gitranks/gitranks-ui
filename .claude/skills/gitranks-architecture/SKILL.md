---
name: gitranks-architecture
description: 'Where code goes in gitranks-ui and the guards that keep it there: the placement rule, the layer order, file size and splitting, unused code. Use when adding a module, component, route or helper, deciding which folder owns something, splitting a large file, or when check-max-lines, check-knip or check-workspace-imports fails. Not for: visual design (gitranks-design).'
---

# gitranks-ui architecture

The placement rule decides where new code goes; the reference files say the rest, one topic each. Much of today's code predates the rule (most of `components/` is one folder per component, `utils/` and `types/` hold some files the rule puts elsewhere); it moves in its own PRs, never inside a logic change.

## Placement rule

- `app/` holds routes. `app/**/components` is private to its route: nothing outside that route imports it.
- `components/ui` holds primitives (shadcn style). `components/shared` holds composites used by more than one domain (created by the first one). `components/<domain>` holds one domain's components.
- `lib/<domain>` holds data reads, actions, paths, cache tags and pure logic. The domains: `build`, `contribute`, `follow`, `interviews`, `learn`, `link-token`, `packages`, `profile-share`, `rankings`, `skills`, `unsung-hero`, `workspace`.
- The other folders under `lib/` are shared infrastructure and import no domain. Three are aggregators and may import every domain's paths and reads, because their job is to list every domain's pages: `sitemap`, `seo` and `routing`.
- `utils/` holds pure, domain-free formatters. `types/` holds generated and ambient types only.
- A helper two domains need goes to a shared folder under `lib/` named for its kind (such as `lib/text`), not into one of the domains.

## Guards

All run in `pnpm lint`, so in the PR check. A new guard takes its file list from `git ls-files`, never from walking the folders.

| Guard | Fails on |
| --- | --- |
| `scripts/check-max-lines.mjs` | a source file over 500 lines (specs, fixtures, snapshots and generated types aside); the files over it today are on `scripts/max-lines-ratchet.json` with a ceiling |
| `scripts/check-knip.mjs` | an unused file or dependency; an unused export or type not on `scripts/knip-ratchet.json` |
| `scripts/check-workspace-imports.mjs` | an import across the product folders that its `ALLOWED` list does not name |
| `scripts/check-prerender-reads.mjs` | a read of the clock or of chance during prerender |
| `scripts/check-public.mjs` | a word this public repository must not hold (the words come from outside it) |

Each list only shrinks: an entry that no longer applies fails until it is removed.

## Reference files

| File | Topic |
| --- | --- |
| `references/layers.md` | the layer order, what each top-level folder may import, error and loading boundaries |
| `references/splitting.md` | the 500-line limit, how to split a file, move PRs and their checks |
