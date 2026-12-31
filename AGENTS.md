<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# This repository is public

Commit messages, PR titles and bodies, code comments and issue comments here are world-readable and permanent; a force-push does not remove a pushed commit (it stays reachable by SHA). Never write into them, including text summarised or carried over from another context:

- the name or existence of another repository, or a cross-repo issue/PR reference (`owner/repo#123`)
- other systems' internals: service or app names, queues, schedulers, background jobs, data stores
- hostnames, IPs, ports, or anything describing how to reach a backend
- deployment and edge details: CI/CD steps, CDN/WAF/firewall rules, or which protection they skip
- env var *values*, or secret names paired with what they unlock

Describe the change in this repo on its own terms. When work depends on something outside it, write "handled outside this repo" and stop: do not name, link or characterise it. If the detail needs recording, ask where the private notes belong rather than putting it here.

# Design

Design work (new screens, changes, reviews, tokens) follows the `gitranks-design` skill (`.claude/skills/gitranks-design/SKILL.md`). Rules: `DESIGN.md`; where designs live: `design/README.md`. Start from the live screens drawn from code, change only what is asked, and redraw a screen after its PR merges.

# Architecture

Where new code goes, what each layer may import, and how big a file may grow: the `gitranks-architecture` skill (`.claude/skills/gitranks-architecture/SKILL.md`). In short:

- `app/` holds routes; `app/**/components` is private to its route. `components/ui` holds the stock shadcn primitives, `components/shared` the site's own primitives and the composites more than one domain uses, `components/<domain>` one domain's components. `lib/<domain>` holds data reads, actions, paths, cache tags and pure logic; the other `lib/` folders are shared infrastructure and import no domain. `utils/` holds pure, domain-free formatters; `types/` generated and ambient types only.
- A folder imports only from its own layer or a lower one: `app/`, `design/`, `proxy.ts` (4) → `components/` (3) → `lib/`, `badge/`, `graphql/`, `auth.ts`, `auth.config.ts` (2) → `utils/` (1) → `types/` (0).
- No source file over 500 lines (`scripts/check-max-lines.mjs`); no unused file, export or dependency (`scripts/check-knip.mjs`); no import against the layers and no import cycle (`scripts/check-deps.mjs`). All run in `pnpm lint`; files over the limit today are on a shrink-only list.
- A new guard takes its file list from `git ls-files`, never from walking the folder tree.
- Code that predates these rules moves in its own PRs, never inside a logic change.

# Tests

What gets a unit test:

- Decision logic, with asserts on values: formatting, ranking, parsing, limits.
- Security and privacy guards: who may see or do something, and what must never leave the server.
- Contracts with the API: the fields a page reads, and what it does when one is missing or refused.

What does not:

- A spec that only asserts that a mock was called.
- A spec that repeats the wording of a page.
- A snapshot of a page's markup or text. A snapshot that pins an output others depend on, such as the badges at their old addresses, stays.
- A second spec file for a rule that another one already covers, unless the architecture skill asks for both, as for a proxy rule. Add the case to the first one.
- A test per line or branch for the sake of coverage.

A change that adds no such logic needs no new spec. A spec passes alone and in any order: the pull request check runs the specs in shards.
