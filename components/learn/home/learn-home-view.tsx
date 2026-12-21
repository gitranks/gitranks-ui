'use client';

import { FirstCourse } from './first-course';
import { OtherCourses, YourCourses } from './home-courses';
import { LearnHomeFoot } from './learn-home-foot';
import { LessonBox } from './lesson-box';
import { ReviewBox } from './review-box';
import { ThirdBox } from './third-box';
import { useCoursePageKeys } from '@/components/learn/course/use-course-keys';
import { HomeRealIssues } from '@/components/learn/home/home-real-issues';
import { LearnPlanRowLive, type ServedLearnPlans } from '@/components/learn/interviews-gate/plan-row';
import { useKeyHints } from '@/lib/course-kit/use-key-hints';
import type { LearnSetupFieldsFragment } from '@/lib/learn/graphql/setup.generated';
import { homeBoxesOf, isNewLearner, type LearnHomeRead } from '@/lib/learn/home';
import { learnTodayIn } from '@/lib/learn/my-progress';
import type { HomeReal } from '@/lib/learn/real-issues';
import type { MaskedListReads } from '@/lib/workspace/issue/masked-issue';

/*
 * Learn home: three boxes (the next lesson, the review, and real issues: the person's fix that needs them,
 * else their fix merged in the last 7 days, else a fix of theirs followed to its end, else the open issues that fit
 * them, else a quiet box with the email for a new one), the "Real issues" rows, the
 * courses the person started, the courses they have not, and the foot. A new learner picks a first course in the
 * boxes' place. The lit box takes Enter, the review R; a fix that needs the person takes the light from the others.
 */

/** Learn home has no search: the page's keys are Enter and R alone. */
const NO_SEARCH = { current: null };
const ignore = () => {};

export type LearnHomeViewProps = {
  home: LearnHomeRead;
  setup: Pick<LearnSetupFieldsFragment, 'mainLanguage' | 'otherLanguages' | 'level'> | null;
  /** The moment the page was drawn, and the zone the person's days are counted in (null: Learn's default). */
  now: string;
  timeZone: string | null;
  /** Key hints shown or not; the browser's answer when not given. */
  hints?: boolean;
  /** The third box and the "Real issues" rows; none while the API does not answer them (the page is then as before). */
  real?: HomeReal | null;
  /** What the masked rows need: the day's full issues, the numbers of a night. */
  reads?: MaskedListReads | null;
  /** The person's Skills page, which the box of a merged fix leads to; none, and that box has no button. */
  skillsHref?: string | null;
  /**
   * The person's interview plans in progress, served once Interviews is open to everyone; until then a person it is
   * open to reads them in the browser. The plan to go on with is a row above the boxes.
   */
  plans?: ServedLearnPlans;
};

/** Learn home, as the person's answer says. */
export function LearnHomeView({
  home,
  setup,
  now,
  timeZone,
  hints: hintsGiven,
  real = null,
  reads = null,
  skillsHref = null,
  plans,
}: LearnHomeViewProps) {
  const live = useKeyHints();
  const hints = hintsGiven ?? live;
  useCoursePageKeys({ inputRef: NO_SEARCH, onClear: ignore });
  const at = new Date(now);
  const today = learnTodayIn(at, timeZone);
  const fresh = isNewLearner(home);
  const boxes = homeBoxesOf(home, at, timeZone);
  // A fix that needs the person comes before everything else of the day; else the light stays where the day puts it
  // (the reviews due, else the next lesson). The open issues never take it.
  const third = real?.box ?? null;
  const highlight = third?.kind === 'fix' && third.state === 'needs-you' ? 'third' : boxes.highlight;
  // The plan to go on with, close above the boxes: nothing for anyone without one. It sits in the boxes' place, so the
  // parts after it keep their places in the tree.
  const planRow = <LearnPlanRowLive {...(plans !== undefined ? { served: plans } : {})} className="-mb-6" />;
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pt-7 pb-16" data-learn-home="">
      {fresh ? (
        <>
          {planRow}
          <FirstCourse home={home} setup={setup} hints={hints} />
        </>
      ) : (
        <>
          {planRow}
          <h1 className="sr-only">Learn home</h1>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-home-boxes="">
            <LessonBox box={boxes.lesson} lit={highlight === 'lesson'} hints={hints} />
            <ReviewBox box={boxes.review} lit={highlight === 'review'} hints={hints} />
            {third ? <ThirdBox box={third} lit={highlight === 'third'} hints={hints} skillsHref={skillsHref} /> : null}
          </div>
        </>
      )}
      {real ? (
        <HomeRealIssues
          key={real.issues.map((row) => row.issue.id).join()}
          fixes={real.fixes}
          issues={real.issues}
          reads={reads}
          now={at}
        />
      ) : null}
      <YourCourses home={home} today={today} />
      <OtherCourses home={home} />
      <LearnHomeFoot />
    </main>
  );
}
