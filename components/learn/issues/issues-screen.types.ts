import type { LessonIssuesEmailHandlers } from '@/components/learn/issues/lesson-issues-email';
import type {
  LearnFixesFieldsFragment,
  LearnQueueFieldsFragment,
  LearnQueueIssueFieldsFragment,
} from '@/lib/learn/graphql/issues.generated';
import type { MaskedIssueFieldsFragment } from '@/lib/workspace/graphql/issue-page.generated';
import type { MaskedListReads } from '@/lib/workspace/issue/masked-issue';

/**
 * What the list shows:
 * - `visitor`: the five for the view, the same for everyone; `pending` while a signed-in person's own are read;
 * - `personal`: the signed-in person's five, with the switches, the counts, the empty end and the emails;
 * - `fixed`: the view's merged fixes ("Fixed" set), ten at a time, the same for everyone;
 * - `unavailable`: the API answers no list, or does not know it yet;
 * - `managed`: no list, for a company-managed GitHub account: why it can't be used, and Sign out;
 * - `failed`: the person's list did not load.
 */
export type IssuesLayer =
  | { kind: 'visitor'; rows: LearnQueueIssueFieldsFragment[]; pending?: boolean }
  | {
      kind: 'personal';
      list: LearnQueueFieldsFragment;
      reads?: MaskedListReads;
      pending?: boolean;
      /** The Learn sign, read on a view of one lesson: true, false, or null when not known. */
      sign?: boolean | null;
    }
  | { kind: 'fixed'; fixes: LearnFixesFieldsFragment }
  | { kind: 'unavailable' }
  | { kind: 'managed' }
  | { kind: 'failed' };

/** The presses a signed-in person's list answers; each optional, so a board draws the list without them. */
export type IssuesHandlers = {
  /** A skip answered: the next issue the API chose, for the list to read again around. */
  onSkipped?: (id: string, next: MaskedIssueFieldsFragment) => void;
  /** A row left the list (taken by someone else, or no longer open). */
  onLeave?: (id: string) => void;
  onRetry?: () => void;
  email?: { pending?: boolean; error?: string | null; onTurnOn?: () => void; onTurnOff?: () => void };
  /** "Email me issues for my lessons", in the empty box of a lesson's view. */
  lessonEmail?: LessonIssuesEmailHandlers;
};
