import { type FragmentDefinitionNode, parse, print } from 'graphql';
import { expect, it } from 'vitest';

import { MaskedIssueFieldsFragmentDoc } from './graphql/issue-page.generated';
import { MASKED_ISSUE_FIELDS } from './masked-issue.fields';

// Two copies of one list until the last hand-written document that asks it goes: a field added to one is missed here.
it('is the same list as the MaskedIssueFields fragment', () => {
  const [fragment] = MaskedIssueFieldsFragmentDoc.definitions as readonly FragmentDefinitionNode[];
  const [byHand] = parse(`fragment MaskedIssueFields on MaskedIssue { ${MASKED_ISSUE_FIELDS} }`).definitions;
  expect(print(byHand)).toBe(print(fragment));
});
