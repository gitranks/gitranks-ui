import type { LearnEmailSettingsFieldsFragment } from '@/lib/learn/graphql/settings.generated';
import { learnSettingsErrorOf } from '@/lib/learn/settings';
import { saveLearnEmailSettingsAction } from '@/lib/learn/settings.actions';
import { forgetSentTimeZone, rememberSentTimeZone } from '@/lib/workspace/settings/email-settings';
import { setContributeEmailSettings } from '@/lib/workspace/settings/key-settings.actions';
import type { LearnEmailSettingsInput } from '@/types/generated/graphql';

type Saved = { ok: true; data: LearnEmailSettingsFieldsFragment } | { ok: false; error: string };

/** Saves from a row: the new settings, or the words of why they were not saved. */
export async function saveLearnEmail(input: LearnEmailSettingsInput): Promise<Saved> {
  const result = await saveLearnEmailSettingsAction(input).catch(() => null);
  if (!result) return { ok: false, error: learnSettingsErrorOf('FAILED') };
  if (!result.ok) return { ok: false, error: learnSettingsErrorOf(result.error) };
  if (!result.data) return { ok: false, error: learnSettingsErrorOf('CLOSED') };
  return { ok: true, data: result.data };
}

/**
 * Sends the device's zone as the device's, kept by the Email rows and the morning emails: the zone kept, or null when
 * the save failed. A failed save forgets the zone as sent, so the next visit sends it again (`TimeZoneNote`).
 */
export async function sendDeviceZone(zone: string): Promise<{ kept: string | null } | null> {
  const sent = await setContributeEmailSettings({ timeZone: zone }).catch(() => null);
  if (!sent?.ok) {
    forgetSentTimeZone();
    return null;
  }
  rememberSentTimeZone(zone);
  return { kept: sent.data.timeZone ?? null };
}
