import { type GraphQLFormattedError, print } from 'graphql';

import type { RequestSource } from '../signed-fetch';
import { errorOf, requestPartial } from './request';
import type DocumentNode from '@/types/typed-document-node';

type DirectParams = {
  revalidate?: number;
  source?: RequestSource;
  githubLogin?: string;
  accountEmail?: string;
  /** With `accountEmail`: GitHub marked it verified at the sign-in. */
  accountEmailVerified?: boolean;
  /** The signed-in account's GitHub node id, from the sign-in. */
  accountGithubNodeId?: string;
  /** Stops the request at request time (the proxy's gates give up on a slow answer); the build has its own. */
  signal?: AbortSignal;
};

/** The operation's data. Any error in the answer is thrown, and the data that came with it is lost. */
export const graphqlDirect = async <TData, TVariables extends Record<string, unknown>>(
  document: DocumentNode<TData, TVariables>,
  variables?: TVariables,
  params?: DirectParams,
): Promise<TData> => {
  const { data, errors } = await graphqlDirectPartial(document, variables, params);
  if (errors.length) throw errorOf(errors);
  return data;
};

/**
 * The operation's data together with its errors, for a read whose parts may fail alone. A field that failed is null in
 * the data, or, where the schema does not let it be null, its nearest parent that may be. So a null at an error's `path`
 * or at a start of it was not read; any other null is the answer. Throws as `graphqlDirect` does when the errors left no
 * data: a failed request, a query the API refuses, a failed root field that may not be null.
 */
export const graphqlDirectPartial = async <TData, TVariables extends Record<string, unknown>>(
  document: DocumentNode<TData, TVariables>,
  variables?: TVariables,
  params?: DirectParams,
): Promise<{ data: TData; errors: readonly GraphQLFormattedError[] }> => {
  const { data, errors } = await requestPartial(print(document), variables, params);
  return { data: data as TData, errors };
};
