import type { ReactNode } from 'react';

import { type HighlightedExample, LessonArticle } from './lesson-article';
import { type LessonCompanyLink, LessonFooter, type LessonFooterLinks, LessonNeighbours } from './lesson-more';
import { type LessonCalls, type LessonDrawn, LessonPlayer, type LessonViewer } from './lesson-player';
import type { HighlightedCode } from '@/lib/course-kit/code-tokens';
import type { LessonSetting } from '@/lib/course-kit/lesson-setting';
import type { LearnGroupLessonFieldsFragment } from '@/lib/learn/graphql/course.generated';
import type { LessonRealFieldsFragment } from '@/lib/learn/graphql/real-issues.generated';
import { type LearnLesson, lessonPlaceOf, lessonPlayerKeyOf } from '@/lib/learn/lesson-page';

export type { HighlightedExample } from './lesson-article';
export type { LessonFooterLinks } from './lesson-more';
export type { LessonCalls, LessonDrawn, LessonViewer } from './lesson-player';

/** Everything a lesson's page draws from: plain data and the page's calls. */
export type LessonViewProps = {
  lesson: LearnLesson;
  /** The lesson's examples as the server highlighted them. */
  examples: readonly HighlightedExample[];
  /** The question's own code, highlighted, when it shows code. */
  questionCodes?: readonly HighlightedCode[];
  /** The lessons of the lesson's group, in order. */
  group: readonly LearnGroupLessonFieldsFragment[];
  /** The signed-in person's side; null for a visitor. */
  viewer: LessonViewer | null;
  mainLanguage?: string | null;
  links: LessonFooterLinks;
  calls: LessonCalls;
  /** Opened from a shared fact (its address ends in `?fact`): "Did you know?" starts open. */
  openFact?: boolean;
  /** For the catalogue: a state drawn as it stands, the key hints. */
  drawn?: LessonDrawn;
  hints?: boolean;
  /** The clock and the person's time zone: with both, the server draws the review's words; else the browser does. */
  now?: Date;
  timeZone?: string;
  /** For the catalogue: a signed-in person without the Learn sign, whose main button is "Keep your progress". */
  keep?: boolean;
  /** For the catalogue: a person with a session whose side did not come, and the line under the card after a save. */
  signedIn?: boolean;
  note?: ReactNode;
  /** The person's real issues for the lesson, and "In the real world" drawn: for the catalogue. */
  real?: LessonRealFieldsFragment | null;
  realWorld?: ReactNode;
  /** The setting the lesson was opened in (an interview plan), and whether the lesson is held: for the catalogue. */
  setting?: LessonSetting | null;
  held?: boolean;
};

/**
 * The parts of a lesson's page that render on the server: the lesson, previous and next, and the footer ("In the real
 * world" goes between the last two). `articleEnd`: the last line of the lesson's text, when there is one. `company`: the link to
 * the company whose own course it is; `legalNotice`: the
 * company's, under the footer's line.
 */
export function lessonPartsOf({
  lesson,
  examples,
  group,
  links,
  mainLanguage,
  articleEnd = null,
  company,
  legalNotice,
}: Pick<LessonViewProps, 'lesson' | 'examples' | 'group' | 'links' | 'mainLanguage'> & {
  articleEnd?: ReactNode;
  company?: LessonCompanyLink;
  legalNotice?: string;
}) {
  const place = lessonPlaceOf(group, lesson.slug, null);
  return {
    article: <LessonArticle lesson={lesson} examples={examples} mainLanguage={mainLanguage} end={articleEnd} />,
    more: (
      <LessonNeighbours lesson={{ previous: lesson.previous, next: lesson.next, group: lesson.group }} place={place} />
    ),
    footer: <LessonFooter changedAt={lesson.changedAt} links={links} company={company} legalNotice={legalNotice} />,
  };
}

/**
 * A lesson's page under the site's header: the player's strip; the lesson, its question and what it gives after the
 * answer; previous and next; "In the real world" when it has something; the line about who wrote it. Two columns, the question beside the text and in sight as
 * the text scrolls; one on a phone, the question after the text. The player is keyed by the lesson and its question
 * (`lessonPlayerKeyOf`).
 */
export function LessonView({ lesson, examples, group, links, mainLanguage, ...player }: LessonViewProps) {
  return (
    <LessonPlayer
      key={lessonPlayerKeyOf(lesson)}
      lesson={lesson}
      group={group}
      mainLanguage={mainLanguage}
      {...lessonPartsOf({ lesson, examples, group, links, mainLanguage })}
      {...player}
    />
  );
}
