import 'server-only';

import * as profilePicksGql from './graphql/profile-picks.generated';
import type { ProfilePick, ProfilePicksStats } from './profile-picks';
import type DocumentNode from '@/types/typed-document-node';

type OwnProfilePicks = {
  ownProfilePicks: { contributor: boolean; items: ProfilePick[]; stats: ProfilePicksStats | null } | null;
};

export const OwnProfilePicksMaskedDocument = profilePicksGql.OwnProfilePicksMaskedDocument as unknown as DocumentNode<
  OwnProfilePicks,
  { login: string }
>;
