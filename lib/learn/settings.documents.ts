import * as settingsGql from './graphql/settings.generated';
import type { LearnEmailSettings, LearnEmailSettingsInput } from './settings';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

export const LearnEmailSettingsDocument = doc<{ learnEmailSettings: LearnEmailSettings | null }>(
  settingsGql.LearnEmailSettingsDocument,
);

export const SaveLearnEmailSettingsDocument = doc<
  { saveLearnEmailSettings: LearnEmailSettings | null },
  { settings: LearnEmailSettingsInput }
>(settingsGql.SaveLearnEmailSettingsDocument);

export const LearnIssuesEmailSettingsDocument = doc<{
  learnEmailSettings: { newIssues?: unknown; newIssuesCover?: unknown } | null;
}>(settingsGql.LearnIssuesEmailSettingsDocument);

export const LearnLessonIssuesEmailSettingsDocument = doc<{
  learnEmailSettings: { lessonIssues?: unknown; lessonIssuesAsked?: unknown } | null;
}>(settingsGql.LearnLessonIssuesEmailSettingsDocument);
