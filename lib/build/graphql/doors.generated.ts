import type * as Types from '@/types/generated/graphql';

import type DocumentNode from '@/types/typed-document-node';
export type BuildCourseProjectsQueryVariables = Types.Exact<{
  course: Types.Scalars['String']['input'];
}>;


export type BuildCourseProjectsQuery = { __typename?: 'Query', buildCourseProjects: Array<{ __typename?: 'BuildProjectCard', slug: string, name: string, thing: string, line: string, level: number, subject: Types.BuildSubject, tags: Array<string>, languages: Array<Types.BuildLanguage>, minutes: number, baseSteps: number, parts: number, needs: Array<string> }> };

export type BuildLessonCourseQueryVariables = Types.Exact<{
  slug: Types.Scalars['String']['input'];
}>;


export type BuildLessonCourseQuery = { __typename?: 'Query', learnLesson?: { __typename?: 'LearnLesson', course: { __typename?: 'LearnLessonLink', slug: string } } | null };

export type BuildSharedBuiltQueryVariables = Types.Exact<{
  login: Types.Scalars['String']['input'];
}>;


export type BuildSharedBuiltQuery = { __typename?: 'Query', skillsPage?: { __typename?: 'SkillsPage', built: Array<{ __typename?: 'SkillsBuilt', project: string, thing: string, languages: Array<string>, steps: number, builtAt: string, gold: boolean }> } | null };

export type BuildCourseFactsQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type BuildCourseFactsQuery = { __typename?: 'Query', learnCourses: Array<{ __typename?: 'LearnCourseCard', slug: string, covers: string, lessons: number }> };


export const BuildCourseProjectsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BuildCourseProjects"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"course"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"buildCourseProjects"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"course"},"value":{"kind":"Variable","name":{"kind":"Name","value":"course"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"BuildProjectCardFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"BuildProjectCardFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"BuildProjectCard"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"thing"}},{"kind":"Field","name":{"kind":"Name","value":"line"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"subject"}},{"kind":"Field","name":{"kind":"Name","value":"tags"}},{"kind":"Field","name":{"kind":"Name","value":"languages"}},{"kind":"Field","name":{"kind":"Name","value":"minutes"}},{"kind":"Field","name":{"kind":"Name","value":"baseSteps"}},{"kind":"Field","name":{"kind":"Name","value":"parts"}},{"kind":"Field","name":{"kind":"Name","value":"needs"}}]}}]} as unknown as DocumentNode<BuildCourseProjectsQuery, BuildCourseProjectsQueryVariables>;
export const BuildLessonCourseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BuildLessonCourse"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"slug"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"learnLesson"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"slug"},"value":{"kind":"Variable","name":{"kind":"Name","value":"slug"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"course"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}}]}}]}}]}}]} as unknown as DocumentNode<BuildLessonCourseQuery, BuildLessonCourseQueryVariables>;
export const BuildSharedBuiltDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BuildSharedBuilt"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"login"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"skillsPage"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"login"},"value":{"kind":"Variable","name":{"kind":"Name","value":"login"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"built"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"project"}},{"kind":"Field","name":{"kind":"Name","value":"thing"}},{"kind":"Field","name":{"kind":"Name","value":"languages"}},{"kind":"Field","name":{"kind":"Name","value":"steps"}},{"kind":"Field","name":{"kind":"Name","value":"builtAt"}},{"kind":"Field","name":{"kind":"Name","value":"gold"}}]}}]}}]}}]} as unknown as DocumentNode<BuildSharedBuiltQuery, BuildSharedBuiltQueryVariables>;
export const BuildCourseFactsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"BuildCourseFacts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"learnCourses"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"slug"}},{"kind":"Field","name":{"kind":"Name","value":"covers"}},{"kind":"Field","name":{"kind":"Name","value":"lessons"}}]}}]}}]} as unknown as DocumentNode<BuildCourseFactsQuery, BuildCourseFactsQueryVariables>;