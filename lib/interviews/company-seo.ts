import type { Metadata } from 'next';

import type { InterviewCompanyPageFieldsFragment } from './graphql/public.generated';
import { INTERVIEWS_OPEN_TO_EVERYONE } from './interviews-parts';
import { interviewCompanyMarkdownPath, interviewCompanyPath } from './paths';
import { companyDescriptionOf, companyTitleOf } from './seo-words';
import { companyCardTitleOf, companyCardUrlOf } from './share-card';
import { withInterviewsPreview } from './share-seo';
import { pageMetadata } from '@/lib/seo/page-metadata';
import { resultTitleOf } from '@/lib/seo/result-title';

/** Never indexed. */
const NOINDEX: Metadata['robots'] = { index: false, follow: false };

/**
 * A company's page for search engines and link previews: "<Company> interview process: rounds by role", the jobs
 * it has plans for with the notice, its own address, its share picture and its Markdown copy. Not indexed while Interviews is not open
 * to everyone.
 */
export function interviewCompanyMetadata(
  page: Pick<InterviewCompanyPageFieldsFragment, 'company' | 'line' | 'positions' | 'sources' | 'checkedAt'>,
): Metadata {
  const { slug } = page.company;
  const metadata = withInterviewsPreview(
    pageMetadata({
      title: resultTitleOf(companyTitleOf(page)),
      description: companyDescriptionOf(page),
      path: interviewCompanyPath(slug),
    }),
    {
      picture: companyCardUrlOf(page),
      alt: companyCardTitleOf(page.company),
      markdown: interviewCompanyMarkdownPath(slug),
    },
  );
  return INTERVIEWS_OPEN_TO_EVERYONE ? metadata : { ...metadata, robots: NOINDEX };
}

/** An address that is no company's page: never indexed. */
export const INTERVIEW_COMPANY_MISSING_METADATA: Metadata = { title: 'Company not found', robots: NOINDEX };
