import type { Metadata } from 'next';

import { ABOUT_LEAD } from './about';
import type { InterviewsHomeFieldsFragment } from './graphql/public.generated';
import { INTERVIEWS_OPEN_TO_EVERYONE } from './interviews-parts';
import { INTERVIEWS_ABOUT_MARKDOWN_PATH, INTERVIEWS_ABOUT_PATH, INTERVIEWS_MINE_PATH } from './paths';
import { INTERVIEWS_CARD_HEADLINE, interviewsCardUrlOf } from './share-card';
import { withInterviewsPreview } from './share-seo';
import { pageMetadata } from '@/lib/seo/page-metadata';

/*
 * What My interviews and How it works tell search engines and link previews. My interviews is a person's own and
 * never indexed. How it works is the same for everyone, and indexed only once Interviews is open to everyone.
 */

const NOINDEX = { index: false, follow: false } as const;

/** My interviews. */
export const INTERVIEWS_MINE_METADATA: Metadata = {
  ...pageMetadata({
    title: 'My interviews',
    description: 'Every interview plan you started, with the round you are on and what comes next.',
    path: INTERVIEWS_MINE_PATH,
  }),
  robots: NOINDEX,
};

/** How it works. */
export const INTERVIEWS_ABOUT_METADATA: Metadata = {
  ...pageMetadata({
    title: { absolute: 'How GitRanks Interviews works' },
    description: ABOUT_LEAD,
    path: INTERVIEWS_ABOUT_PATH,
  }),
  ...(INTERVIEWS_OPEN_TO_EVERYONE ? {} : { robots: NOINDEX }),
};

/** How it works with Interviews' share picture, as the home's (it has none of its own), and its Markdown copy. */
export const interviewsAboutMetadataOf = (home: Pick<InterviewsHomeFieldsFragment, 'top'>): Metadata =>
  withInterviewsPreview(INTERVIEWS_ABOUT_METADATA, {
    picture: interviewsCardUrlOf(home),
    alt: INTERVIEWS_CARD_HEADLINE,
    markdown: INTERVIEWS_ABOUT_MARKDOWN_PATH,
  });
