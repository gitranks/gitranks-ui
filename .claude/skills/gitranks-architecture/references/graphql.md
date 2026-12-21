# GraphQL operations and their types

An operation is a `.gql` file, checked against the committed schema (`types/generated/schema.graphql`) and typed from it by `pnpm codegen`. No document and no API type is written by hand. `node scripts/check-graphql.mjs` (in `pnpm lint`) holds that; files that predate it are on `scripts/graphql-documents-ratchet.json`, which only shrinks.

## Where things are

| `.gql` files | Generated into |
| --- | --- |
| `lib/<domain>/graphql/<name>.gql`: every new operation | `lib/<domain>/graphql/<name>.generated.ts`, beside it |
| `graphql/**/*.gql`: rankings, profile, repository, package and badge operations | `types/generated/operations.ts` |

- For an operation `UnsungHeroCurrent` the generated file exports `UnsungHeroCurrentDocument`, `UnsungHeroCurrentQuery` and `UnsungHeroCurrentQueryVariables`; for a fragment `HeroUsageFacts`, `HeroUsageFactsFragment`. Codegen writes names in PascalCase: `LearnPRHero` exports `LearnPrHeroDocument`.
- Generated files are committed and never edited. Biome, the line limit and the unused-export check skip them; knip still fails on a generated file nothing imports, and check-graphql on a `*Document` no code imports.
- A fragment has one home: the domain that owns its type. Another domain spreads it by name, with no import; its type is exported only from its home. The product folders' boundary holds for a spread as for an import: Learn spreads a fragment of `lib/workspace`, never one of `lib/contribute`. Fragments do not cross between `lib/` and the top-level `graphql/`: declare the fields again in a fragment of the domain.
- Every fragment is spread by an operation. It lives in a file whose types code imports, or beside an operation that spreads it: a file holding only a fragment nobody imports is an unused file to knip.
- Operation and fragment names are unique across the repository.
- Every schema type and enum is in `@/types/generated/graphql` (`PackageRegistry`, `UnsungHeroDownloadsPer`): an enum is a const object and a string union, so `'NPM'` is assignable. The file holds no document, so a module the browser loads may import an enum's values from it. Importing a value from `operations.ts` or a `*.generated.ts` brings documents into the page: there, types only, unless the module sends the operation.
- `DateTime` is `string`. A `JSON` field is `unknown`: it gets one parser, `lib/<domain>/<name>.parse.ts`, built on `lib/parse/unknown.ts`. The parser's return type is the one hand-written type for API data allowed.
- Types a `lib` function computes for a component (view models such as `UnsungHero`) are not API types and stay hand-written.

## Reading

- `graphqlDirect(XDocument, variables, options)` answers the data and throws on any error in the answer. Use it unless a part of the read may fail alone.
- `graphqlDirectPartial` answers `{ data, errors }`. Only a field the schema lets be null can fail alone: a failed non-null field nulls its nearest parent that may be null, and a failed root field that is non-null loses the whole answer, which is thrown. Do not join such a root field with others.
- A null at an error's `path`, or at a start of it (`hero` for `hero.name`), is "not read", not "none": the caller tells the two apart. A cached read (`'use cache'`) that came with errors is not kept for its full lifetime.

## Commands

| Command | Does |
| --- | --- |
| `pnpm codegen` | writes both outputs from the committed schema; an operation that reads a field the schema does not have fails it |
| `node scripts/check-graphql.mjs` | the three rules at the top of the script, among them every validation rule of GraphQL (codegen skips unused variables and unknown directives); writes nothing |
| `node scripts/check-graphql.mjs --list` | the files that build documents by hand today |
| `node scripts/check-live-schema.mjs` | first in `pnpm build`: the `.gql` operations against the schema the running API answers with. In a deploy build an operation that does not fit, or a schema that cannot be read, stops the build; any other build skips it and says so |
| `pnpm check:graphql` | the same check, then the spec that validates what the listed files build against the schema |

A field the schema does not have cannot be read yet. The snapshot is refreshed outside this repo; do not add a field to it by hand, and do not go back to a hand-written document for it.

## Converting a domain

The worked example is `lib/unsung-hero/graphql/` with `lib/unsung-hero/unsung-hero-read.ts` and `lib/unsung-hero/hero-usage.ts`. Convert a fragment's home before the domains that borrow it. A file over 500 lines cannot grow: split it first, in its own PR.

1. Take the domain's files from `--list`. Check who imports each one: `git grep -n "<name>.documents"`, specs, fixtures and `design/` included.
2. Write each operation in `lib/<domain>/graphql/<name>.gql`, one file per screen or flow. Keep the operation's name, variables, defaults and selection exactly as they are: a conversion changes no request. Group the comments with the operation (`#`).
3. Turn each field list held in a string constant (`const ISSUE = '…'`) that more than one place asks into a fragment on its schema type, spread where the constant was interpolated. One constant used on two schema types becomes two fragments; a list asked in one place is written there.
4. Run `pnpm codegen`. Compare the old and new documents: with fragments inlined, the selections must match. A fragment changes the text sent and nothing else.
   A domain too large for one PR stops here first: its `*.documents.ts` keeps its exports, each one the generated document under the hand-written type its callers use (`doc<Hand, Variables>(attemptGql.ContributeAttemptDocument)`, as in `lib/learn/check.documents.ts`), and stays on the list. The next PRs do the steps below for a part of it at a time.
5. Point the callers at the generated file: `import { XDocument, type XQuery } from './graphql/<name>.generated'`. Name a nested type from the operation, `NonNullable<XQuery['field']>`, or give it a fragment and use the fragment's type.
6. Delete the hand-written API types and run `pnpm types`. Follow the errors:
   - A field the schema allows to be null is typed `field?: T | null`. Handle the null; never cast it away and never keep the hand type to hide it.
   - A hand type that says `string` where the schema has an enum: use the enum, in the other hand types that feed the same function too.
   - A hand type more than one unconverted file uses becomes an alias of a generated type (`export type ApiHeroUsageFacts = Partial<HeroUsageFactsFragment>`) until they convert.
   - A union by `kind` written by hand where the schema has one flat type with nullable fields (`BuildState`, `BuildGold`) is not an API type: keep it as a view model, and write the `lib` function that builds it from the generated type, with a case for a `kind` whose fields came back null (`lib/build/build-mine.ts`, `lib/interviews/plan-page.ts`).
   - `Record<string, never>` variables: call `graphqlDirect(XDocument)` with none.
7. Type specs and fixtures by the generated types (`const apiHero: UnsungHeroCurrentQuery['unsungHero'] = …`). A fixture that no longer fits held a shape the API does not answer: fix the fixture.
8. Delete the `*.documents.ts` file (or the document in a `*.data.ts`) and the API types file, and remove their entries from `scripts/graphql-documents-ratchet.json`. A file on the knip or line list leaves it in the same PR when it no longer applies.
9. Specs that mock or import the old documents file name the generated one. A spec that reads a document's text with `print` sees fragment spreads: assert on the fields, not on the text. A new spec that looks for a field must follow the spreads.
10. Run `pnpm lint`, `pnpm types` and `pnpm test`. Commit the `.gql` files, the generated files and the shorter list together.

When the list is empty, delete it, its spec (`scripts/check-graphql-documents.spec.ts`) and the `check:graphql` line that runs it.
