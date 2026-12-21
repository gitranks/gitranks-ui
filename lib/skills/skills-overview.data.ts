import 'server-only';

import { SkillsOverviewDocument } from './graphql/skills.generated';
import type { SkillsOverviewMine } from './skills-overview';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

/** The viewer's view as their profile's overview reads it; null signed out, and when it cannot be read. Never kept. */
export async function loadSkillsOverview(githubLogin: string): Promise<SkillsOverviewMine | null> {
  try {
    const { skillsMine } = await graphqlDirect(SkillsOverviewDocument, {}, { source: 'client', githubLogin });
    return skillsMine ?? null;
  } catch {
    return null;
  }
}
