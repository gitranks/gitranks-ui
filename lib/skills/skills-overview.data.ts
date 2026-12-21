import 'server-only';

import * as skillsGql from './graphql/skills.generated';
import type { SkillsOverviewMine } from './skills-overview';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import type DocumentNode from '@/types/typed-document-node';

const SkillsOverviewDocument = skillsGql.SkillsOverviewDocument as unknown as DocumentNode<
  { skillsMine: SkillsOverviewMine | null },
  Record<string, never>
>;

/** The viewer's view as their profile's overview reads it; null signed out, and when it cannot be read. Never kept. */
export async function loadSkillsOverview(githubLogin: string): Promise<SkillsOverviewMine | null> {
  try {
    const { skillsMine } = await graphqlDirect(SkillsOverviewDocument, {}, { source: 'client', githubLogin });
    return skillsMine ?? null;
  } catch {
    return null;
  }
}
