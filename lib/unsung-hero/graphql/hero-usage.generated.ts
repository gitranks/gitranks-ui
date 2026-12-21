import type * as Types from '@/types/generated/graphql';

import type DocumentNode from '@/types/typed-document-node';
export type HeroUsageFactsFragment = { __typename?: 'UnsungHeroLinkFacts', weeklyDownloads: number, downloads?: number | null, downloadsPer?: Types.UnsungHeroDownloadsPer | null, dependents?: number | null };

export const HeroUsageFactsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"HeroUsageFacts"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"UnsungHeroLinkFacts"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"weeklyDownloads"}},{"kind":"Field","name":{"kind":"Name","value":"downloads"}},{"kind":"Field","name":{"kind":"Name","value":"downloadsPer"}},{"kind":"Field","name":{"kind":"Name","value":"dependents"}}]}}]} as unknown as DocumentNode<HeroUsageFactsFragment, unknown>;