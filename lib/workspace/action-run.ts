import { type ContributeActionResult, contributeErrorOf } from './errors';
import { viewerEmail, viewerLogin } from '@/lib/auth/viewer';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type DocumentNode from '@/types/typed-document-node';

/** Who GitHub said the signed-in user is, at the sign-in, for a call that must hold before GitRanks knows them. */
export type ViewerIdentity = {
  accountGithubNodeId?: string;
  accountEmail?: string;
  accountEmailVerified?: boolean;
};

/** A write (a mutation) carries the session's email, so the emails the user asks for have an address; a read never. */
const isWrite = (document: DocumentNode<unknown, never>) =>
  (document as unknown as { definitions: { kind: string; operation?: string }[] }).definitions.some(
    (definition) => definition.kind === 'OperationDefinition' && definition.operation === 'mutation',
  );

export const accountEmailFor = async (document: DocumentNode<unknown, never>) =>
  isWrite(document) ? await viewerEmail() : undefined;

/**
 * Every action runs as the session's user, never one named in its arguments. `identity`: what GitHub said of that user
 * at the sign-in (`viewerSignIn`), for the one action that must hold before GitRanks has read their profile.
 */
export async function run<TData, TVariables extends Record<string, unknown>, T>(
  document: DocumentNode<TData, TVariables>,
  variables: TVariables | undefined,
  pick: (data: TData) => T,
  identity?: ViewerIdentity,
): Promise<ContributeActionResult<T>> {
  const githubLogin = await viewerLogin();
  if (!githubLogin) return { ok: false, error: 'SIGNED_OUT' };
  try {
    const accountEmail = await accountEmailFor(document as DocumentNode<unknown, never>);
    const data = await graphqlDirect(document, variables, {
      source: 'client',
      githubLogin,
      accountEmail,
      ...identity,
    });
    return { ok: true, data: pick(data) };
  } catch (error) {
    return { ok: false, ...contributeErrorOf(error) };
  }
}
