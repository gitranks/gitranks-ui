import type { BuildSettingsFieldsFragment } from '../graphql/settings.generated';

/* Build's row in Settings as the approved designs draw it. */

/** A person with a build, the reminders as they come: on. */
export const buildRemindersOn: BuildSettingsFieldsFragment = { reminders: true };

/** The switch turned off. */
export const buildRemindersOff: BuildSettingsFieldsFragment = { reminders: false };
