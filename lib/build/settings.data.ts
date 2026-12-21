import 'server-only';

import { type BuildActionResult, buildErrorOf, invalidBuildAction } from './build-action';
import {
  BuildSettingsDocument,
  type BuildSettingsFieldsFragment,
  SaveBuildSettingsDocument,
} from './graphql/settings.generated';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';

/**
 * The signed-in person's Build settings: null when they have no build yet, and on any
 * failure (Settings then shows no row). Never kept.
 */
export async function loadBuildSettings(githubLogin: string): Promise<BuildSettingsFieldsFragment | null> {
  try {
    const { buildSettings } = await graphqlDirect(BuildSettingsDocument, undefined, { source: 'ssr', githubLogin });
    return buildSettings ?? null;
  } catch {
    return null;
  }
}

/** Saves the person's reminders (`{ reminders }`), as the session's person: the settings as saved. */
export async function saveBuildSettings(
  githubLogin: string,
  body: Record<string, unknown>,
): Promise<BuildActionResult<BuildSettingsFieldsFragment>> {
  if (typeof body.reminders !== 'boolean') return invalidBuildAction();
  try {
    const { saveBuildSettings: saved } = await graphqlDirect(
      SaveBuildSettingsDocument,
      { input: { reminders: body.reminders } },
      { source: 'client', githubLogin },
    );
    return { ok: true, data: saved };
  } catch (error) {
    return { ok: false, error: buildErrorOf(error) };
  }
}
