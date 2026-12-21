import { readFileSync } from 'node:fs';

import type { CodegenConfig } from '@graphql-codegen/cli';
import { type ASTNode, buildASTSchema, type DocumentNode, Kind, lexicographicSortSchema, parse, visit } from 'graphql';

/**
 * The schema is a file: the one `CODEGEN_SCHEMA` points at (`CODEGEN_SCHEMA=path/to/schema.gql pnpm codegen`), else the
 * committed snapshot, `types/generated/schema.graphql`. The plugins are pinned in package.json, so either way the
 * generated types keep the committed style.
 *
 * Every description (on types, fields, arguments, enum values, …) and every deprecation reason is stripped before any
 * plugin runs, so neither the snapshot nor the generated types carry one: a deprecation stays as a bare `@deprecated`.
 * String default values of arguments are data and stay. `scripts/check-graphql-descriptions.mjs` (in `pnpm lint`) holds
 * the committed snapshot to that.
 */
const SNAPSHOT = 'types/generated/schema.graphql';

/** The document without its descriptions and deprecation reasons. */
function withoutDescriptions(document: DocumentNode): DocumentNode {
  return visit(document, {
    enter(node: ASTNode) {
      if (node.kind === Kind.DIRECTIVE && node.name.value === 'deprecated' && node.arguments?.length) {
        return { ...node, arguments: [] };
      }
      if ('description' in node && node.description) return { ...node, description: undefined };
      return undefined;
    },
  });
}

const source = readFileSync(process.env.CODEGEN_SCHEMA || SNAPSHOT, 'utf8');

/** What the TypeScript outputs share: how a scalar, an enum and a typed document are written. */
const OPERATIONS = {
  documentNodeImport: '@/types/typed-document-node',
  enumsAsConst: true,
  strictScalars: true,
  scalars: { DateTime: 'string', JSON: 'unknown' },
};

const config: CodegenConfig = {
  // Sorted, as codegen sorts a schema it loads itself, so the outputs do not follow the file's order.
  schema: lexicographicSortSchema(buildASTSchema(withoutDescriptions(parse(source)))),
  generates: {
    // The schema's types and enums, and no document: a browser module may import an enum's values from here.
    './types/generated/graphql.ts': {
      plugins: ['typescript'],
      config: OPERATIONS,
    },
    './types/generated/operations.ts': {
      documents: ['graphql/**/*.gql'],
      // One file, with the schema's types imported from the file beside it as the `lib/` files import them.
      preset: {
        buildGeneratesSection: ({ baseOutputDir, plugins, pluginMap, ...options }) => [
          {
            ...options,
            filename: baseOutputDir,
            plugins: [{ schemaTypes: {} }, ...plugins],
            pluginMap: { ...pluginMap, schemaTypes: { plugin: () => "import type * as Types from './graphql';\n" } },
            config: { ...options.config, namespacedImportName: 'Types' },
          },
        ],
      },
      plugins: ['typescript-operations', 'typed-document-node'],
      config: { ...OPERATIONS, useTypeImports: true },
    },
    './lib/': {
      documents: ['lib/**/graphql/*.gql'],
      preset: 'near-operation-file',
      presetConfig: { extension: '.generated.ts', baseTypesPath: '~@/types/generated/graphql' },
      plugins: ['typescript-operations', 'typed-document-node'],
      config: { ...OPERATIONS, useTypeImports: true },
    },
    './types/generated/schema.graphql': {
      plugins: ['schema-ast'],
    },
  },
};

export default config;
