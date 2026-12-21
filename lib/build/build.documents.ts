import * as homeGql from './graphql/home.generated';
import type { BuildBar } from './types';
import type DocumentNode from '@/types/typed-document-node';

export const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

export const BuildBarDocument = doc<{ buildBar: BuildBar | null }>(homeGql.BuildBarDocument);
