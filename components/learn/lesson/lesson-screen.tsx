import { LessonLive } from './lesson-live';
import type { LessonCompanyLink } from './lesson-more';
import type { SharedFixes } from './lesson-real-world';
import { lessonPartsOf } from './lesson-view';
import { JsonLd } from '@/components/infra/json-ld';
import { LessonInterviewsNote, type ServedCourseInterviews } from '@/components/learn/interviews-gate/course-gate';
import { lessonMistakeHref } from '@/lib/learn/learn-links';
import type { LearnLessonPage } from '@/lib/learn/lesson-page.data';
import { learnLessonMarkdownPath } from '@/lib/learn/paths';
import { learnLessonJsonLd } from '@/lib/learn/seo/lesson';

/**
 * A lesson of ours as its route draws it: the same for everyone, rendered on the server with its code highlighted,
 * then the person's side read in the browser (`LessonLive`), with its structured data. Its footer links its Markdown
 * copy. `openFact`: opened from a shared fact (`?fact`). `fixes`: the lesson's merged fixes, on their way (a promise
 * that streams in); without them, a signed-in person reads them with their side. `interviews`: what Interviews says of
 * the lesson's course, served once Interviews is open to everyone; until then a person it is open to reads it in the
 * browser, and the lesson's text ends with the sentence about its group's topic. `company`: the company whose own
 * course the lesson is of, linked in the footer, and `legalNotice`: the notice it asks for there.
 */
export function LessonScreen({
  page,
  openFact = false,
  fixes = null,
  interviews,
  company,
  legalNotice,
}: {
  page: LearnLessonPage;
  openFact?: boolean;
  fixes?: SharedFixes;
  interviews?: ServedCourseInterviews;
  company?: LessonCompanyLink;
  legalNotice?: string;
}) {
  const { lesson, examples, questionCodes, group } = page;
  const links = { markdown: learnLessonMarkdownPath(lesson.slug), report: lessonMistakeHref(lesson.title) };
  const articleEnd = (
    <LessonInterviewsNote
      course={lesson.course.slug}
      group={lesson.group.slug}
      {...(interviews !== undefined ? { served: interviews } : {})}
    />
  );
  const parts = lessonPartsOf({ lesson, examples, group, links, articleEnd, company, legalNotice });
  return (
    <>
      <JsonLd payloads={learnLessonJsonLd(lesson)} />
      <LessonLive
        lesson={lesson}
        group={group}
        questionCodes={questionCodes}
        article={parts.article}
        more={parts.more}
        footer={parts.footer}
        openFact={openFact}
        fixes={fixes}
      />
    </>
  );
}
