import type { Route } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { WhyHiddenDialog } from '@/components/workspace/masked-issue/why-hidden';
import type { IssueNumbersFieldsFragment, IssuePageFieldsFragment } from '@/lib/workspace/graphql/issue-page.generated';
import { type IssueStarted, startedLineOf } from '@/lib/workspace/issue/issue-page-learn';
import { limitEndOf } from '@/lib/workspace/issue/masked-issue';
import type { IssuePageState } from '@/types/generated/graphql';

/**
 * The page of one issue in the states that are one sentence and one way on (a look that ended, the day's limit, an
 * issue that is not open to the person, the start), and an issue kept for learners from Contribute.
 */

/** What an end reads of the page. */
export type EndProps = {
  page: IssuePageFieldsFragment;
  /** Whose page it is: from Contribute nobody holds an issue by looking at it. */
  from: 'learn' | 'contribute';
  back: { href: Route; label: string };
  numbers: Pick<IssueNumbersFieldsFragment, 'read' | 'kept'> | null;
  now: Date;
  pressing?: boolean;
  onSee?: () => void;
  started?: IssueStarted | null;
  learnHref?: Route | null;
};

/** One end of a look: one sentence that says what happened, and one way on. */
function End({
  state,
  title,
  text,
  kept = false,
  children,
}: {
  state: string;
  title: string;
  text: string | null;
  kept?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      className="flex flex-col items-start gap-3 rounded-xl border bg-card p-5"
      data-end={state}
      data-kept={kept ? '' : undefined}
    >
      <h1 tabIndex={-1} className="m-0 text-2xl font-bold tracking-tight outline-none">
        {title}
      </h1>
      {text ? <p className="m-0 max-w-[70ch] text-sm text-muted-foreground">{text}</p> : null}
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </section>
  );
}

export const PRIMARY = 'h-10 px-6 font-semibold max-sm:min-h-11';

/** "Back to Issues", the way on of every end: the main one, or beside another. */
export function BackToIssues({ href, primary }: { href: Route; primary: boolean }) {
  return (
    <Button asChild variant={primary ? 'default' : 'ghost'} className={primary ? PRIMARY : 'h-9 px-3'}>
      <Link href={href} prefetch={false} data-primary-action={primary ? '' : undefined}>
        Back to Issues
      </Link>
    </Button>
  );
}

/** What the page says of an issue kept for learners: the line, and when it opens to Contribute once that is known. */
export type KeptWords = { line: string; opens: string | null };

/** "Open it in Learn", to the same issue's page from Learn, where the person can take it. */
function OpenInLearn({ href }: { href: Route }) {
  return (
    <Button asChild className={PRIMARY}>
      <Link href={href} prefetch={false} data-primary-action="" data-open-in-learn="">
        Open it in Learn
      </Link>
    </Button>
  );
}

/** In place of the press (or the start form): the line, and the way to it in Learn for a person who uses Learn. */
export function KeptForLearners({ words, learnHref }: { words: KeptWords; learnHref: Route | null }) {
  return (
    <div className="flex flex-col items-start gap-2.5" data-kept="">
      <p className="m-0 text-sm font-medium" data-kept-line="">
        {words.opens ? `${words.line} ${words.opens}` : words.line}
      </p>
      {learnHref ? <OpenInLearn href={learnHref} /> : null}
    </div>
  );
}

/**
 * An end that would offer the press again (or says the issue is not on the list), for an issue kept for learners: the
 * line as its heading, when it opens to Contribute, the way to it in Learn and the way back.
 */
export function keptEndOf(state: IssuePageState, words: KeptWords, props: EndProps): ReactNode {
  const learnHref = props.learnHref ?? null;
  return (
    <End state={state} title={words.line.slice(0, -1)} text={words.opens} kept>
      {learnHref ? <OpenInLearn href={learnHref} /> : null}
      <BackToIssues href={props.back.href} primary={!learnHref} />
    </End>
  );
}

/**
 * The ends that offer the press again or say the issue is not on the list: from Contribute, said as kept instead. Not
 * on the list only after a refused press (`keptOnRefusal`).
 */
export const KEPT_ENDS: ReadonlySet<IssuePageState> = new Set(['EXPIRED', 'REPLACED', 'NOT_AVAILABLE']);

/** The end's words and its way on, for the ends that are one sentence. */
export function endOf(
  state: Exclude<IssuePageState, 'MASKED' | 'FULL' | 'SEEN' | 'GIVEN_BACK'>,
  props: EndProps,
): ReactNode {
  const back = (primary: boolean) => <BackToIssues href={props.back.href} primary={primary} />;
  const pressing = props.pressing ?? false;
  const again = (
    <Button
      type="button"
      className={`${PRIMARY} aria-disabled:opacity-60`}
      onClick={pressing ? undefined : props.onSee}
      aria-disabled={pressing || undefined}
      data-primary-action=""
    >
      {pressing ? 'Opening…' : 'See the full issue again'}
    </Button>
  );
  switch (state) {
    case 'EXPIRED':
      return (
        <End
          state={state}
          title="The 15 minutes are over"
          text="The issue went back to the list, so someone else may take it. If it is still free you can see it again. That counts as one more of today's issues."
        >
          {again}
          {back(false)}
        </End>
      );
    case 'REPLACED':
      return (
        <End
          state={state}
          title="You gave this issue back when you saw another"
          text="You hold one issue at a time. If this one is still free you can see it again. That counts as one more of today's issues."
        >
          {again}
          {back(false)}
        </End>
      );
    case 'TAKEN':
      return (
        <End
          state={state}
          title={
            props.from === 'contribute' ? 'Someone else is on this issue' : 'Someone else is looking at this issue'
          }
          text={
            props.from === 'contribute'
              ? 'If they give it up, it returns to your list.'
              : 'They hold it for up to 15 minutes. If they give it back, it returns to your list.'
          }
        >
          {back(true)}
        </End>
      );
    case 'LIMIT': {
      const words = props.page.looks
        ? limitEndOf(props.page.looks)
        : { title: 'You have seen your full issues for today', text: 'You can see more after 00:00 UTC.' };
      return (
        <End state={state} title={words.title} text={words.text}>
          {back(true)}
          <WhyHiddenDialog numbers={props.numbers} from={props.from} />
        </End>
      );
    }
    case 'LEFT_POOL':
      return (
        <End
          state={state}
          title="This issue is no longer open for a fix"
          text="It was closed or taken on GitHub. It did not count against today's issues."
        >
          {back(true)}
        </End>
      );
    case 'NOT_AVAILABLE':
      return (
        <End
          state={state}
          title="This issue is not on your list"
          text="You gave it back or skipped it before, or the project is not open to you right now. Your list has others."
        >
          {back(true)}
        </End>
      );
    case 'STARTED':
      return (
        <End
          state={state}
          title="You started this issue"
          text={
            props.started
              ? `${startedLineOf(props.started, props.now)} Its page shows each step as it goes.`
              : 'Your agent is on it. Its page shows each step as it goes.'
          }
        >
          {props.page.startPath ? (
            <Button asChild className={PRIMARY}>
              <Link href={props.page.startPath as Route} prefetch={false} data-primary-action="">
                Go to its page
              </Link>
            </Button>
          ) : null}
          {back(!props.page.startPath)}
        </End>
      );
  }
}
