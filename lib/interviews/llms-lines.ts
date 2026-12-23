import type { InterviewsHomeFieldsFragment } from './graphql/public.generated';
import {
  INTERVIEWS_ABOUT_MARKDOWN_PATH,
  INTERVIEWS_ABOUT_PATH,
  INTERVIEWS_HOME_MARKDOWN_PATH,
  INTERVIEWS_HOME_PATH,
  INTERVIEWS_INDEX_JSON_PATH,
  interviewCompanyMarkdownPath,
  interviewPlanMarkdownPath,
} from './paths';
import { linkSafeLine } from '@/lib/text/words';

/**
 * Interviews' section of the site's `llms.txt`, listed once Interviews is open to everyone: its home, the list of every
 * company and plan in Markdown and in JSON, How it works, the address of a company's and a plan's Markdown copy, then each
 * company that has a plan with its plans, each linked to its copy.
 */
export function interviewsLlmsLinesOf(
  home: Pick<InterviewsHomeFieldsFragment, 'companies'>,
  url: (path: string) => string,
): string[] {
  const companies = home.companies.filter((card) => card.company?.slug && card.plans.length > 0);
  return [
    '## Interviews',
    '',
    `- [GitRanks Interviews](${url(INTERVIEWS_HOME_PATH)}): interview plans for engineers. A plan follows the real rounds of one company's interview, in order, with short lessons for each round. Built from public sources, each fact with who states it; not official pages of the companies ([Markdown](${url(INTERVIEWS_HOME_MARKDOWN_PATH)}))`,
    `- [Every company and plan in Markdown](${url(INTERVIEWS_HOME_MARKDOWN_PATH)}) and [in JSON](${url(INTERVIEWS_INDEX_JSON_PATH)}): one list, each with its Markdown copy and the day it last changed`,
    `- [How it works](${url(INTERVIEWS_ABOUT_PATH)}): where the facts come from ([Markdown](${url(INTERVIEWS_ABOUT_MARKDOWN_PATH)}))`,
    `- A company's page in Markdown: ${url('/interviews/<company>.md')}`,
    `- A plan's page in Markdown: ${url('/interviews/<company>/<plan>.md')}`,
    ...companies.flatMap((card) => [
      `- [${linkSafeLine(card.company.name)}](${url(interviewCompanyMarkdownPath(card.company.slug))}): ${card.plans.length} ${card.plans.length === 1 ? 'plan' : 'plans'}`,
      ...card.plans.map(
        (plan) => `  - [${linkSafeLine(plan.name)}](${url(interviewPlanMarkdownPath(plan.company.slug, plan.slug))})`,
      ),
    ]),
    '',
  ];
}
