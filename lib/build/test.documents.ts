import { doc } from './build.documents';
import * as testGql from './graphql/test.generated';
import type { BuildLanguage, BuildTest, BuildTestAnswer, BuildTestKind, BuildTestRun } from './types';

type TestOf = { project: string; kind: BuildTestKind; language?: BuildLanguage | null };

export const BuildTestDocument = doc<{ buildTest: BuildTest | null }, TestOf>(testGql.BuildTestDocument);

export const StartBuildTestDocument = doc<{ startBuildTest: BuildTestRun | null }, TestOf>(
  testGql.StartBuildTestDocument,
);

export const AnswerBuildTestDocument = doc<
  { answerBuildTest: BuildTestAnswer | null },
  { run: string; question: string; pick: number | null }
>(testGql.AnswerBuildTestDocument);
