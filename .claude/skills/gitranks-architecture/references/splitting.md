# Splitting files

## The limit

No source file over 500 lines. Specs, fixtures (`__fixtures__/`, `*.fixtures.*`), snapshots and generated files (`types/generated/`, `*.generated.ts`) are not counted. `scripts/check-max-lines.mjs` enforces it; `node scripts/check-max-lines.mjs --list` prints today's files over it.

Files over the limit today are listed in `scripts/max-lines-ratchet.json` with their line count as a ceiling. A listed file may shrink (lower its ceiling when it does), never grow past it. A change that has to add lines to a listed file splits the file first, in its own PR. A file that drops under the limit leaves the list in the same PR.

## How to split

- By responsibility: one file per section of a screen, per step of a flow, per family of cards, per kind of rule. Pure logic in a component file moves to `lib/<domain>`.
- No barrels: a split file is imported by its new path, and every import is rewritten in the same PR.
- Export names stay the same, so a split changes import lines and nothing else.
- The file's spec passes unchanged, or is split along the same lines.

## Move PRs

A PR that moves or splits code (or deletes unreachable code) changes no logic, and a logic PR moves nothing. A move PR shows it changed nothing users see with two before-and-after checks on the same commits, pasted into its body:

- Routes: `pnpm exec next build --experimental-build-mode=compile` compiles every route without prerendering (no API needed). The list of routes it prints (compile mode does not decide static or dynamic, so compare route names only), `.next/app-path-routes-manifest.json`, `.next/routes-manifest.json` (without its build id) and the proxy's matchers must come out identical.
- Screens: `pnpm design:export` before and after (it overwrites `.design/`, so copy the first run aside); every exported screen must be identical once the commit stamp each file carries (`data-design-commit`) is ignored. A deletion lists the screens it changes on purpose; the stylesheet may lose utility classes only deleted files used.

`git diff -M` of a move PR shows renames and import lines only.
