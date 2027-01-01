import type * as Types from '@/types/generated/graphql';

import type DocumentNode from '@/types/typed-document-node';
export type NewsletterStateQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type NewsletterStateQuery = { __typename?: 'Query', newsletterState?: { __typename?: 'NewsletterViewerResult', state: Types.NewsletterViewerState, address?: string | null } | null };

export type NewsletterSubscribeMutationVariables = Types.Exact<{
  input: Types.NewsletterSubscribeInput;
}>;


export type NewsletterSubscribeMutation = { __typename?: 'Mutation', newsletterSubscribe?: { __typename?: 'NewsletterSubscribeResult', state: Types.NewsletterSubscribeState } | null };

export type NewsletterUnsubscribeMutationVariables = Types.Exact<{ [key: string]: never; }>;


export type NewsletterUnsubscribeMutation = { __typename?: 'Mutation', newsletterUnsubscribe?: { __typename?: 'NewsletterUnsubscribeResult', state: Types.NewsletterUnsubscribeState } | null };


export const NewsletterStateDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"NewsletterState"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"newsletterState"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}},{"kind":"Field","name":{"kind":"Name","value":"address"}}]}}]}}]} as unknown as DocumentNode<NewsletterStateQuery, NewsletterStateQueryVariables>;
export const NewsletterSubscribeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"NewsletterSubscribe"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"NewsletterSubscribeInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"newsletterSubscribe"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}}]}}]}}]} as unknown as DocumentNode<NewsletterSubscribeMutation, NewsletterSubscribeMutationVariables>;
export const NewsletterUnsubscribeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"NewsletterUnsubscribe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"newsletterUnsubscribe"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"state"}}]}}]}}]} as unknown as DocumentNode<NewsletterUnsubscribeMutation, NewsletterUnsubscribeMutationVariables>;