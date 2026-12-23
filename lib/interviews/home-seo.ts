import type { Metadata } from 'next';

import type { InterviewsHomeFieldsFragment } from './graphql/public.generated';
import { INTERVIEWS_OPEN_TO_EVERYONE } from './interviews-parts';
import { INTERVIEWS_HOME_MARKDOWN_PATH, INTERVIEWS_HOME_PATH, INTERVIEWS_INDEX_JSON_PATH } from './paths';
import { homeDescriptionOf, homeTitleOf } from './seo-words';
import { INTERVIEWS_CARD_HEADLINE, interviewsCardUrlOf } from './share-card';
import { withInterviewsPreview } from './share-seo';
import { pageMetadata } from '@/lib/seo/page-metadata';
import { resultTitleOf } from '@/lib/seo/result-title';

/*
 * What Interviews home tells search engines and link previews, from the home read: "Software engineer interview process
 * at 92 companies". While Interviews is open only to some people, the page is not indexed.
 */

/** What a plan is, in one sentence: the home's Markdown copy, and its description while the read has no companies. */
export const INTERVIEWS_HOME_DESCRIPTION =
  'A plan follows the real rounds of one company’s interview, in order, with short lessons and small projects for each round.';

/**
 * Interviews home's metadata, with its share picture (the top five's logos, from the home read) and its Markdown copy.
 * `noindex` until Interviews is open to everyone.
 */
export function interviewsHomeMetadataOf(home: Pick<InterviewsHomeFieldsFragment, 'top' | 'companies'>): Metadata {
  const metadata = withInterviewsPreview(
    pageMetadata({
      title: resultTitleOf(homeTitleOf(home)),
      description: homeDescriptionOf(home) ?? INTERVIEWS_HOME_DESCRIPTION,
      path: INTERVIEWS_HOME_PATH,
    }),
    {
      picture: interviewsCardUrlOf(home),
      alt: INTERVIEWS_CARD_HEADLINE,
      markdown: INTERVIEWS_HOME_MARKDOWN_PATH,
      json: INTERVIEWS_INDEX_JSON_PATH,
    },
  );
  return INTERVIEWS_OPEN_TO_EVERYONE ? metadata : { ...metadata, robots: { index: false, follow: false } };
}
