// The committed schema snapshot, `types/generated/schema.graphql`, holds no description: `codegen.ts` strips every one
// (on types, fields, arguments, enum values, …) before it writes the snapshot, and this check fails when one is there,
// so the snapshot only ever carries the schema's shape. Run: `node scripts/check-graphql-descriptions.mjs` (in
// `pnpm lint`).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { getLocation, parse, Source, visit } from 'graphql';

/** The snapshot, from the repository root. */
export const SNAPSHOT = 'types/generated/schema.graphql';

/** Every description in a schema text, as `{ line, column, of }`, `of` naming what it describes. */
export function descriptionsIn(text) {
  const source = new Source(text);
  const found = [];
  visit(parse(source), {
    enter(node) {
      if (!node.description) return;
      const { line, column } = getLocation(source, node.description.loc.start);
      found.push({ line, column, of: node.name?.value ?? node.kind });
    },
  });
  return found;
}

/** The problems of the snapshot's text, one `file:line:column` line per description. */
export const problemsIn = (file, text) =>
  descriptionsIn(text).map(({ line, column, of }) => `${file}:${line}:${column} holds a description (of ${of})`);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = readFileSync(fileURLToPath(new URL(`../${SNAPSHOT}`, import.meta.url)), 'utf8');
  const problems = problemsIn(SNAPSHOT, text);
  for (const problem of problems) console.error(`check-graphql-descriptions: ${problem}`);
  if (problems.length) {
    console.error('check-graphql-descriptions: run `pnpm codegen`, which strips them');
    process.exit(1);
  }
  console.log(`check-graphql-descriptions: ${SNAPSHOT} holds no description`);
}
