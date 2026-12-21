import * as skillsGql from './graphql/skills.generated';
import type { SkillsBrief, SkillsFixes, SkillsLogins, SkillsMine, SkillsPage, SkillsState } from './skills.types';
import type DocumentNode from '@/types/typed-document-node';

const doc = <TData, TVariables extends Record<string, unknown> = Record<string, never>>(document: unknown) =>
  document as DocumentNode<TData, TVariables>;

type Login = { login: string };

export const SkillsPageDocument = doc<{ skillsPage: SkillsPage | null }, Login>(skillsGql.SkillsPageDocument);

export const SkillsBriefDocument = doc<{ skillsBrief: SkillsBrief | null }, Login>(skillsGql.SkillsBriefDocument);

export const SkillsFixesDocument = doc<{ skillsFixes: SkillsFixes | null }, Login & { after: string }>(
  skillsGql.SkillsFixesDocument,
);

export const SkillsLoginsDocument = doc<{ skillsLogins: SkillsLogins }, { after: string | null }>(
  skillsGql.SkillsLoginsDocument,
);

export const SkillsMineDocument = doc<{ skillsMine: SkillsMine | null }>(skillsGql.SkillsMineDocument);

export const SkillsTabDocument = doc<{ skillsMine: { state: SkillsState; tabNew: boolean } | null }>(
  skillsGql.SkillsTabDocument,
);

export const SetSkillsHiddenDocument = doc<{ setSkillsHidden: SkillsMine | null }, { hidden: boolean }>(
  skillsGql.SetSkillsHiddenDocument,
);

export const MarkSkillsSeenDocument = doc<{ markSkillsSeen: boolean }>(skillsGql.MarkSkillsSeenDocument);
