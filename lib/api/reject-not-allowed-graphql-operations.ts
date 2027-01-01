import { type FieldNode, Kind, parse, visit } from 'graphql';

const ALLOWED_ROOT_FIELDS = new Set([
  'globalRankByLogin',
  'insight',
  'insights',
  'organization',
  'profileRemoved',
  'user',
]);

/**
 * Whether the browser's query is refused. A query passes only as one query operation (fragment definitions beside it
 * are fine) whose root selects exactly one of the allowed fields, written as a plain field, with no alias and no
 * introspection field anywhere (fragments included). Without aliases, each field is read at most once under its
 * parent, so one request costs at most one page's read: two root fields, the same field twice, or a paged list asked
 * again under another name are refused. A fragment spread or an inline fragment on the root is refused too, as it
 * could name any field of the root type.
 */
export function rejectNotAllowedGraphqlOperations(query: unknown): boolean {
  try {
    if (!query || typeof query !== 'string') {
      return true;
    }

    const ast = parse(query);
    const operations = ast.definitions.filter((definition) => definition.kind === Kind.OPERATION_DEFINITION);
    if (ast.definitions.some((d) => d.kind !== Kind.OPERATION_DEFINITION && d.kind !== Kind.FRAGMENT_DEFINITION)) {
      return true;
    }
    if (operations.length !== 1 || operations[0].operation !== 'query') {
      return true;
    }

    const [root] = operations[0].selectionSet.selections;
    if (
      operations[0].selectionSet.selections.length !== 1 ||
      root.kind !== Kind.FIELD ||
      !ALLOWED_ROOT_FIELDS.has(root.name.value)
    ) {
      return true;
    }

    let refused = false;
    visit(ast, {
      Field(node: FieldNode) {
        if (node.alias || node.name.value.startsWith('__')) {
          refused = true;
        }
      },
    });

    return refused;
  } catch (err) {
    console.error('Failed to parse query:', err);
    return true; // reject on any parsing error
  }
}
