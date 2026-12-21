import * as prTimelineGql from './graphql/pr-timeline.generated';
import type { PrTimelineAnswer, PrTimelineHelped, PublicPrTimeline } from './pr-timeline.types';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

export const PrTimelineDocument = doc<
  { contributePrTimeline: PrTimelineAnswer | null },
  { owner: string; repo: string; number: number }
>(prTimelineGql.PrTimelineDocument);

export const PrTimelineByAttemptDocument = doc<
  { contributePrTimelineByAttempt: { timeline: { nameWithOwner: string; number: number } | null } | null },
  { id: string }
>(prTimelineGql.PrTimelineByAttemptDocument);

export const PublicPrTimelinesDocument = doc<{ publicPrTimelines: PublicPrTimeline[] }>(
  prTimelineGql.PublicPrTimelinesDocument,
);

export const PrTimelineHelpedDocument = doc<
  { contributePrTimeline: { timeline: PrTimelineHelped | null } | null },
  { owner: string; repo: string; number: number }
>(prTimelineGql.PrTimelineHelpedDocument);
