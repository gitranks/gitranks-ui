import type { FullIssueFieldsFragment, MaskedIssueFieldsFragment } from '@/lib/workspace/graphql/issue-page.generated';

/*
 * Issues: one list of real open issues, each masked with the lesson it uses or teaches. The switches ("For
 * you", "Lessons I learned") and the chips (a course, a lesson, a project, a language, "Fixed") live in the address,
 * so a view can be linked. A visitor sees the same five for the view; a signed-in person sees their own five with the switches.
 */

/* ------------------------------------------------------------------------------------------------------------------ */
/* What the API answers                                                                                               */
/* ------------------------------------------------------------------------------------------------------------------ */

/** What a row says of its lesson: "Uses …, which you learned", "Teaches …, which is new for you", or no line. */
export type LearnIssueWhy = 'USES_LEARNED' | 'TEACHES_NEW' | 'NO_LESSON';

/** The lesson an issue is linked to. */
export type LearnIssueLesson = { slug: string; title: string; course: string; courseName: string };

/** A row of Learn's list: the masked issue with its lesson and why; `full` only on a row whose project the viewer named. */
export type IssuesRow = {
  issue: MaskedIssueFieldsFragment;
  full: FullIssueFieldsFragment | null;
  lesson: LearnIssueLesson | null;
  why: LearnIssueWhy;
  learnOnly: boolean;
};

/** Which empty end the list shows: issues wait outside "For you" (counted in `outsideForYou`), or none at all. */
export type IssuesEmptyEnd = 'OUTSIDE_FOR_YOU' | 'NONE';

/** The signed-in person's five, the count of each switch flipped (null for none), the empty end and the email's switch. */
export type IssuesList = {
  rows: IssuesRow[];
  forYouCount: number | null;
  learnedCount: number | null;
  emptyEnd: IssuesEmptyEnd | null;
  outsideForYou: number | null;
  /** "A new issue for you" is on. */
  emailOn: boolean;
  /** The address that email goes to, as the API shows it; null when there is none. */
  emailTo: string | null;
  /** "Email me issues for my lessons" is on; null when the API does not say. */
  lessonIssues: boolean | null;
  /** On a view of one lesson: whether that email covers the lesson for the person; null otherwise. */
  lessonIssuesCovered: boolean | null;
};

/** A visitor's five for a view. */
export type IssuesListPublic = { rows: IssuesRow[] };

/** The list "A new issue for you" covers. */
export type IssuesEmailCover = 'FOR_YOU' | 'LEARNED';

/** "A new issue for you" as a save answers it. */
export type LearnIssuesEmail = { newIssues: boolean; newIssuesCover: IssuesEmailCover | null };

/** A merged fix made with Learn. */
export type LearnFixRow = {
  /** `owner/name`. */
  repo: string;
  issueNumber: number;
  /** The pull request's number. */
  number: number;
  title: string;
  issueUrl: string;
  /** The pull request's address. */
  url: string;
  /** The fixer's login. */
  fixer: string;
  lesson: LearnIssueLesson | null;
  mergedAt: string | null;
  /** Learn's language of the project (`go`, `javascript`); null or left out when not known. */
  language?: string | null;
};

/** Ten merged fixes at most, how many the view holds, and the next page's cursor (null on the last). */
export type LearnFixes = { rows: LearnFixRow[]; total: number; next: string | null };
