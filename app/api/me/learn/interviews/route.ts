import { auth } from '@/auth';
import { coursesInterviewsOf } from '@/components/learn/interviews-gate/courses-interviews';
import { noStoreJson } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { interviewsOpenWithin } from '@/lib/interviews/interviews-gate';
import { loadInterviewsForCourses } from '@/lib/interviews/learn.data';
import { loadLearnCourse } from '@/lib/learn/course.data';
import type { LearnCourseFieldsFragment } from '@/lib/learn/graphql/course.generated';

/**
 * What the list of all courses shows of Interviews, for a person Interviews is open to, read in the browser after the
 * list is up: `{ interviews }`, the top five, the companies with the courses their plans use, and the cards of the
 * section Interviews (each read by its slug, which answers while the list leaves them out). Null signed out (without
 * asking the API), when Interviews is not open to them, with nothing to show, and on any failure. Never kept: it
 * answers only for this person.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const viewer = viewerOf(req);
  let interviews = null;
  if (viewer && (await interviewsOpenWithin(viewer))) {
    try {
      const answer = await loadInterviewsForCourses();
      const read = await Promise.all(answer.section.map(({ slug }) => loadLearnCourse(slug).catch(() => null)));
      interviews = coursesInterviewsOf(
        answer,
        read.filter((course): course is LearnCourseFieldsFragment => course !== null),
      );
    } catch {
      interviews = null;
    }
  }
  return noStoreJson({ interviews });
});
