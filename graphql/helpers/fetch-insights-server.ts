import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { InsightDocument, InsightsDocument } from '@/types/generated/operations';

type FetchInsightsOptions = {
  skip?: number;
  limit?: number;
};

export const fetchInsightsServer = async ({ skip = 0, limit = 20 }: FetchInsightsOptions = {}) => {
  const { insights } = (await graphqlDirect(InsightsDocument, { skip, limit })) ?? {};

  return { insights };
};

export const fetchInsightServer = async (id: string) => {
  const { insight } = (await graphqlDirect(InsightDocument, { id })) ?? {};

  if (insight) {
    return { insight };
  }

  return { insight: null };
};
