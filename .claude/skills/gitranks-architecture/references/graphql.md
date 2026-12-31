# GraphQL operations and their types

An operation is a `.gql` file, checked against the committed schema (`types/generated/schema.graphql`) and typed from it by `pnpm codegen`. No document and no API type is written by hand. `node scripts/check-graphql.mjs` (in `pnpm lint`) refuses a document written by hand; a type written by hand is for the review to catch.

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
| `node scripts/check-live-schema.mjs` | first in `pnpm build`: the `.gql` operations against the schema the running API answers with. In a deploy build an operation that does not fit, or a schema that cannot be read, stops the build; any other build skips it and says so. What only a feature with its switch off asks (`SWITCHED` in the script, by name) is left out and named in the log |

A field the schema does not have cannot be read yet. The snapshot is refreshed outside this repo; do not add a field to it by hand, and do not go back to a hand-written document for it.

## Writing an operation and its types

The worked example is `lib/unsung-hero/graphql/` with `lib/unsung-hero/unsung-hero-read.ts` and `lib/unsung-hero/hero-usage.ts`.

1. Write the operation in `lib/<domain>/graphql/<name>.gql`, one file per screen or flow, with its comments (`#`) above it. A field list asked in more than one place is a fragment on its schema type.
2. Run `pnpm codegen` and import from the generated file: `import { XDocument, type XQuery } from './graphql/<name>.generated'`. Name a nested type from the operation, `NonNullable<XQuery['field']>`, or give it a fragment and use the fragment's type. Never write the type by hand.
3. A field the schema allows to be null is typed `field?: T | null`. Handle the null; never cast it away. Where the schema has an enum, use the enum and not `string`, in the types of the functions it is passed to as well.
4. A union by `kind` where the schema has one flat type with nullable fields (`BuildState`, `BuildGold`) is not an API type: it is a view model, and a `lib` function builds it from the generated type, with a case for a `kind` whose fields came back null (`lib/build/build-mine.ts`, `lib/interviews/plan-page.ts`).
5. A route of ours that hands on what `lib` read answers that function's type, and the browser reads it by the same type. Never pass it again through the function that reads the API's answer: the shapes differ, and rows are dropped.
6. An operation without variables: `graphqlDirect(XDocument)` with none, or `{}` before options.
7. Type specs and fixtures by the generated types (`const apiHero: UnsungHeroCurrentQuery['unsungHero'] = …`). A fixture that does not fit holds a shape the API does not answer: fix the fixture. A spec that reads a document's text with `print` sees fragment spreads: assert on the fields, not on the text. A new spec that looks for a field must follow the spreads.
8. A change of fields or fragments that should change no request: compare the old and new documents. With fragments inlined, the selections must match.
9. Run `pnpm lint`, `pnpm types` and `pnpm test`. Commit the `.gql` files and the generated files together.
