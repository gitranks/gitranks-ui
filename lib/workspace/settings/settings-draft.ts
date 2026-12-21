import { MODELS, ordinalDay, parseAmount } from '@/lib/workspace/format';
import type { ContributeSettingsFieldsFragment } from '@/lib/workspace/graphql/overview.generated';
import type {
  ContributeDcoMode,
  ContributeEffort,
  ContributeModel,
  ContributePace,
  ContributeSettingsInput,
} from '@/types/generated/graphql';

/** A settings page as its form holds it: the draft, the patch each page saves, and the words of its folds. Pure. */

/** The sign-off choices, as the form and the Settings row say them. */
export const DCO_CHOICES = [
  ['ASK', 'Ask me on each PR to a repo that requires it'],
  ['STANDING', 'Sign off automatically when a repo requires DCO'],
] as const satisfies readonly (readonly [ContributeDcoMode, string])[];

/** "Writing tests" takes no model of its own as this: Radix takes no empty value, and it is `null` in the draft. */
export const SAME_AS_MAIN = 'same';

export const helperModelLabelOf = (model: ContributeModel) =>
  `${MODELS[model]}${model === 'CLAUDE_HAIKU_5_5' ? ' (cheaper)' : ''}`;

export const testModelLabelOf = (model: ContributeModel | null) => (model ? MODELS[model] : 'Same as the main model');

export type Draft = Record<
  | 'cycleCapUsd'
  | 'weekCapUsd'
  | 'dayCapUsd'
  | 'attemptCapUsd'
  | 'attemptsAtATime'
  | 'sweepDays'
  | 'maxChangedLines'
  | 'maxFiles'
  | 'openPrsAtATime',
  string
> & {
  pace: ContributePace;
  renewalDay: number;
  mainModel: ContributeModel;
  helperModel: ContributeModel;
  testModel: ContributeModel | null;
  effort: ContributeEffort;
  dco: ContributeDcoMode;
};

const money = (value: number | null | undefined) => (typeof value === 'number' ? `$${value}` : '');

export const draftOf = (settings: ContributeSettingsFieldsFragment): Draft => ({
  cycleCapUsd: money(settings.cycleCapUsd),
  weekCapUsd: money(settings.weekCapUsd),
  dayCapUsd: money(settings.dayCapUsd),
  attemptCapUsd: money(settings.attemptCapUsd),
  attemptsAtATime: String(settings.attemptsAtATime),
  sweepDays: String(settings.sweepDays),
  maxChangedLines: String(settings.maxChangedLines),
  maxFiles: String(settings.maxFiles),
  openPrsAtATime: String(settings.openPrsAtATime),
  pace: settings.pace,
  renewalDay: settings.renewalDay,
  mainModel: settings.mainModel,
  helperModel: settings.helperModel,
  testModel: settings.testModel ?? null,
  effort: settings.effort,
  dco: settings.dco,
});

export type SettingsSection = 'limits' | 'pacing' | 'agent' | 'prs';
type Section = SettingsSection;

/** Why a field is refused: its label. */
export type SettingsInvalid = { invalid: string };

/** A refused field, thrown out of the section's fields. */
class Refused {
  constructor(readonly label: string) {}
}

/** Each section's patch from the draft, or the first field that is not a valid number. */
export function patchOf(section: Section, draft: Draft): { patch: ContributeSettingsInput } | SettingsInvalid {
  const required = (label: string, text: string, integer = false) => {
    const value = parseAmount(text);
    if (value === null || value === undefined || (integer && !Number.isInteger(value))) throw new Refused(label);
    return value;
  };
  const optional = (label: string, text: string) => {
    const value = parseAmount(text);
    if (value === undefined) throw new Refused(label);
    return value;
  };
  try {
    switch (section) {
      case 'limits':
        return {
          patch: {
            cycleCapUsd: required('Each billing cycle', draft.cycleCapUsd),
            weekCapUsd: optional('Each week', draft.weekCapUsd),
            dayCapUsd: optional('Each day', draft.dayCapUsd),
            attemptCapUsd: required('Each run', draft.attemptCapUsd),
          },
        };
      case 'pacing':
        return {
          patch: {
            pace: draft.pace,
            sweepDays: required('Sweep days', draft.sweepDays, true),
            renewalDay: draft.renewalDay,
          },
        };
      case 'agent':
        return {
          patch: {
            mainModel: draft.mainModel,
            helperModel: draft.helperModel,
            testModel: draft.testModel,
            effort: draft.effort,
          },
        };
      case 'prs':
        return {
          patch: {
            maxChangedLines: required('Changed lines', draft.maxChangedLines, true),
            maxFiles: required('Files', draft.maxFiles, true),
            openPrsAtATime: required('Open PRs at a time', draft.openPrsAtATime, true),
            attemptsAtATime: required('Attempts at a time', draft.attemptsAtATime, true),
            dco: draft.dco,
          },
        };
    }
  } catch (error) {
    if (!(error instanceof Refused)) throw error;
    return { invalid: error.label };
  }
}

/**
 * Each page's sections, saved together, and the fields its fold holds: the Agent tab's budget and model (the hosted
 * agent's), and Settings' pull requests (both agents').
 */
export const PAGES = {
  budget: { sections: ['limits', 'pacing'], folded: ['Each week', 'Each day', 'Each run', 'Sweep days'] },
  model: { sections: ['agent'], folded: [] },
  'pull-requests': { sections: ['prs'], folded: [] },
} as const satisfies Record<string, { sections: SettingsSection[]; folded: string[] }>;

export type SettingsFormPage = keyof typeof PAGES;

/** One patch for a page's sections, or the label of the first field that is not a valid number. */
export function pagePatchOf(
  page: SettingsFormPage,
  draft: Draft,
): { patch: ContributeSettingsInput } | SettingsInvalid {
  let patch: ContributeSettingsInput = {};
  for (const section of PAGES[page].sections) {
    const built = patchOf(section, draft);
    if ('invalid' in built) return built;
    patch = { ...patch, ...built.patch };
  }
  return { patch };
}

/** A cap as the fold's line says it: "$15 a day", "no week cap", or what was typed that is not a number. */
const capLabel = (text: string, what: string) => {
  const value = parseAmount(text);
  if (value === undefined) return `${what} cap “${text.trim()}”`;
  return value === null ? `no ${what} cap` : `$${value} a ${what}`;
};

/** The sweep as the fold's line says it: "sweep 3 days", "sweep 1 day"; nothing while the field is empty. */
const sweepLabel = (text: string) => {
  const days = text.trim();
  if (!days) return null;
  return `sweep ${days === '1' ? '1 day' : `${days} days`}`;
};

/** What the fold of More limits says of them, as typed. The run cap is called a run, as its field is. */
export const moreLimitsSummaryOf = (draft: Draft) =>
  [
    capLabel(draft.weekCapUsd, 'week'),
    capLabel(draft.dayCapUsd, 'day'),
    capLabel(draft.attemptCapUsd, 'run'),
    sweepLabel(draft.sweepDays),
    `renews on ${ordinalDay(draft.renewalDay)}`,
  ]
    .filter(Boolean)
    .join(' · ');
