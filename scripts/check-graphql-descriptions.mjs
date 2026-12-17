// The committed schema snapshot, `types/generated/schema.graphql`, holds no description and no deprecation reason:
// `codegen.ts` strips every description (on types, fields, arguments, enum values, …) and the reason of every
// `@deprecated` before it writes the snapshot, and this check fails when one is there, so the snapshot only ever carries
// the schema's shape. A bare `@deprecated` and the string default values of arguments (data, not prose) pass. Run:
// `node scripts/check-graphql-descriptions.mjs` (in `pnpm lint`).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { getLocation, parse, Source, visit } from 'graphql';

/** The snapshot, from the repository root. */
export const SNAPSHOT = 'types/generated/schema.graphql';

/** Whether a directive is a `@deprecated` that carries a reason. */
const isDeprecationWithReason = (directive) =>
  directive.name.value === 'deprecated' && (directive.arguments ?? []).some((arg) => arg.name.value === 'reason');

/**
 * Every description and every deprecation reason in a schema text, as `{ line, column, what, of }`: `what` is
 * `description` or `deprecation reason`, `of` names what it is on.
 */
export function descriptionsIn(text) {
  const source = new Source(text);
  const found = [];
  const add = (what, node, at) => {
    const { line, column } = getLocation(source, at.loc.start);
    found.push({ line, column, what, of: node.name?.value ?? node.kind });
  };
  visit(parse(source), {
    enter(node) {
      if (node.description) add('description', node, node.description);
      for (const directive of node.directives ?? []) {
        if (isDeprecationWithReason(directive)) add('deprecation reason', node, directive);
      }
    },
  });
  return found;
}

/** The problems of the snapshot's text, one `file:line:column` line per description or deprecation reason. */
export const problemsIn = (file, text) =>
  descriptionsIn(text).map(({ line, column, what, of }) => `${file}:${line}:${column} holds a ${what} (of ${of})`);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = readFileSync(fileURLToPath(new URL(`../${SNAPSHOT}`, import.meta.url)), 'utf8');
  const problems = problemsIn(SNAPSHOT, text);
  for (const problem of problems) console.error(`check-graphql-descriptions: ${problem}`);
  if (problems.length) {
    console.error('check-graphql-descriptions: run `pnpm codegen`, which strips them');
    process.exit(1);
  }
  console.log(`check-graphql-descriptions: ${SNAPSHOT} holds no description and no deprecation reason`);
}
