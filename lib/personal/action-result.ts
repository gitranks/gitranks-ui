type GraphqlError = { extensions?: { code?: string } };

/**
 * The codes of the GraphQL errors a call threw, as the client throws them: the `errors` array as JSON in the message.
 * An error code missing is ""; a message that is not such an array, none.
 */
export const graphqlCodesOf = (error: unknown): string[] => {
  try {
    const parsed = JSON.parse((error as Error)?.message ?? '');
    return Array.isArray(parsed) ? parsed.map((item: GraphqlError) => item?.extensions?.code ?? '') : [];
  } catch {
    return [];
  }
};
