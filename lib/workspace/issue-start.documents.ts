import * as startPageGql from './graphql/start-page.generated';
import type { IssueStart } from './issue-start';
import type DocumentNode from '@/types/typed-document-node';

export const StartContributeIssueDocument = startPageGql.StartContributeIssueDocument as unknown as DocumentNode<
  { startContributeIssue: IssueStart },
  { issueId: string }
>;
