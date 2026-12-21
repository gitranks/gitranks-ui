'use server';

import { run } from '@/lib/workspace/action-run';
import {
  ConnectClaudeKeyDocument,
  ConnectClaudeKeyWithLimitsDocument,
  SetContributeEmailSettingsDocument,
  SetContributeSettingsDocument,
} from '@/lib/workspace/contribute.documents';
import type {
  ContributeConnectKeyResult,
  ContributeConnectLimits,
  ContributeDeleteDataResult,
  ContributeEmailSettings,
  ContributeEmailSettingsInput,
  ContributeSettings,
  ContributeSettingsInput,
} from '@/lib/workspace/contribute.types';
import { emailSettingsInputOf } from '@/lib/workspace/email-settings';
import type { ContributeActionResult } from '@/lib/workspace/errors';
import { ContributeFeedComputedAtDocument } from '@/lib/workspace/graphql/issues.generated';
import { RemoveLlmKeyDocument, SetResolveHumansDocument } from '@/lib/workspace/graphql/overview.generated';
import {
  DeleteContributeDataDocument,
  NoteProviderInterestDocument,
  RevokeGithubGrantDocument,
  WithdrawProviderInterestDocument,
} from '@/lib/workspace/graphql/settings.generated';
import type { ContributeClaudePlan, ContributeComingSoonProvider } from '@/types/generated/graphql';

export type ConnectKeyInput = {
  key: string;
  plan: ContributeClaudePlan;
  renewalDay: number;
  confirmedLimit: boolean;
  cycleCapUsd?: number;
  /** The limits the user set themselves; left out, the plan's defaults apply. */
  limits?: ContributeConnectLimits;
};

const amountOf = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : undefined);

/** The limits as the API takes them: a week or day cap is a number or null (none); anything else is left out. */
function connectLimitsOf(limits: ContributeConnectLimits): ContributeConnectLimits {
  const cap = (value: unknown) => (value === null ? null : amountOf(value));
  const week = cap(limits.weekCapUsd);
  const day = cap(limits.dayCapUsd);
  const attempt = amountOf(limits.attemptCapUsd);
  return {
    ...(week !== undefined ? { weekCapUsd: week } : {}),
    ...(day !== undefined ? { dayCapUsd: day } : {}),
    ...(attempt !== undefined ? { attemptCapUsd: attempt } : {}),
    ...(limits.pace === 'EVEN' || limits.pace === 'FAST' ? { pace: limits.pace } : {}),
  };
}

export async function connectClaudeKey(
  input: ConnectKeyInput,
): Promise<ContributeActionResult<ContributeConnectKeyResult>> {
  const cycleCapUsd = amountOf(input.cycleCapUsd);
  const variables = {
    key: String(input.key ?? '').trim(),
    plan: input.plan,
    renewalDay: Math.trunc(Number(input.renewalDay)),
    confirmedLimit: input.confirmedLimit === true,
    ...(cycleCapUsd !== undefined ? { cycleCapUsd } : {}),
  };
  const pick = (data: { connectClaudeKey: ContributeConnectKeyResult }) => data.connectClaudeKey;
  // Only a connect with the user's own limits asks for them, so one from a plan works on an API without them.
  if (input.limits && typeof input.limits === 'object') {
    return run(ConnectClaudeKeyWithLimitsDocument, { ...variables, limits: connectLimitsOf(input.limits) }, pick);
  }
  return run(ConnectClaudeKeyDocument, variables, pick);
}

/** When the user's picks were last computed; null until the first time. */
export async function readFeedComputedAt(): Promise<ContributeActionResult<string | null>> {
  return run(ContributeFeedComputedAtDocument, undefined, (data) => data.contributeFeedComputedAt?.computedAt ?? null);
}

export async function removeClaudeKey(): Promise<ContributeActionResult<boolean>> {
  return run(RemoveLlmKeyDocument, undefined, (data) => data.removeLlmKey);
}

export async function saveContributeSettings(
  settings: ContributeSettingsInput,
): Promise<ContributeActionResult<ContributeSettings>> {
  return run(SetContributeSettingsDocument, { settings }, (data) => data.setContributeSettings);
}

export async function noteProviderInterest(
  provider: ContributeComingSoonProvider,
): Promise<ContributeActionResult<boolean>> {
  return run(NoteProviderInterestDocument, { provider }, (data) => data.noteProviderInterest);
}

export async function withdrawProviderInterest(
  provider: ContributeComingSoonProvider,
): Promise<ContributeActionResult<boolean>> {
  return run(WithdrawProviderInterestDocument, { provider }, (data) => data.withdrawProviderInterest);
}

export async function deleteContributeData(): Promise<ContributeActionResult<ContributeDeleteDataResult>> {
  return run(DeleteContributeDataDocument, undefined, (data) => data.deleteContributeData);
}

export async function revokeGithubGrant(): Promise<ContributeActionResult<boolean>> {
  return run(RevokeGithubGrantDocument, undefined, (data) => data.revokeGithubGrant);
}

/**
 * Saves the user's Email rows, or (with the time zone alone) notes their browser's zone. Only the fields given, and
 * only well-formed ones, are sent; a call with none is refused here.
 */
export async function setContributeEmailSettings(
  input: ContributeEmailSettingsInput,
): Promise<ContributeActionResult<ContributeEmailSettings>> {
  const variables = emailSettingsInputOf(input);
  if (!Object.keys(variables).length) return { ok: false, error: 'INVALID' };
  return run(SetContributeEmailSettingsDocument, variables, (data) => data.setContributeEmailSettings);
}

/** Whether a follow-up's replies resolve people's threads too (off: only bots'; reviewers resolve their own). */
export async function setResolveHumanThreads(on: boolean): Promise<ContributeActionResult<boolean>> {
  return run(
    SetResolveHumansDocument,
    { on: on === true },
    (data) => data.setContributeSettings?.resolveHumanThreads === true,
  );
}
