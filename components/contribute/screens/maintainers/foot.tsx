import { ThumbsDown, ThumbsUp } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';

import { LEARN_PART_ID } from './learn-part';
import { H2, SMALL } from './section';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PrCardFacts } from '@/components/workspace/pull-request/pr-card';
import { CONTACT_EMAIL } from '@/lib/legal';
import type { ContributePrCardFieldsFragment } from '@/lib/workspace/graphql/maintainer.generated';
import { prUrlOf, reportPathOf } from '@/lib/workspace/pull-request/pr-feedback';

/** The page's foot: the question about the pull request the visitor came from, or the note alone. */
export const FOOT_ID = 'feedback';

/** The two notes on a PR, each its own form on the report page: the strip's buttons and the foot's answers. */
function feedbackLinksOf(card: ContributePrCardFieldsFragment) {
  return {
    helped: reportPathOf({ from: card.attemptId }, 'helped'),
    notHelped: reportPathOf({ from: card.attemptId }),
  };
}

/**
 * The PR a footer link came from, with the two notes on it. A Learn PR has one more line: the author answered
 * questions before sending it, their answers on its public page when it has one, and the part about Learn.
 */
export function PrStrip({
  card,
  timelinePath = null,
}: {
  card: ContributePrCardFieldsFragment;
  timelinePath?: string | null;
}) {
  const links = feedbackLinksOf(card);
  return (
    <Card
      data-pr-strip={card.attemptId}
      className="flex-col items-stretch justify-between gap-4 border-primary/40 bg-primary/10 p-5 shadow-none md:flex-row md:items-center"
    >
      <div className="flex min-w-0 flex-col gap-1">
        <span className={SMALL}>You came here from this pull request</span>
        <PrCardFacts card={card} />
        {card.learn ? (
          <span data-learn-line="" className="mt-0.5 text-sm break-words">
            Made with GitRanks Learn: before sending it, {card.contributorLogin ?? 'its author'} answered questions
            about the change.{' '}
            {timelinePath ? (
              <>
                <Link
                  href={timelinePath as Route}
                  prefetch={false}
                  className="font-medium whitespace-nowrap text-link hover:underline"
                >
                  See their answers
                </Link>{' '}
                <span className="text-muted-foreground">·</span>{' '}
              </>
            ) : null}
            <a href={`#${LEARN_PART_ID}`} className="font-medium whitespace-nowrap text-link hover:underline">
              What that means <span aria-hidden="true">↓</span>
            </a>
          </span>
        ) : timelinePath ? (
          <Link href={timelinePath as Route} prefetch={false} className="text-sm font-medium text-link hover:underline">
            See how this PR was made →
          </Link>
        ) : null}
      </div>
      <div className="flex flex-none flex-wrap gap-2">
        <Button asChild variant="outline" size="lg" className="max-sm:min-h-11">
          <Link href={links.helped} prefetch={false}>
            This PR helped
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="max-sm:min-h-11">
          <Link href={links.notHelped} prefetch={false}>
            This PR did not help
          </Link>
        </Button>
      </div>
    </Card>
  );
}

const COURSES_NOTE = 'We also write courses about some projects. To have one corrected or taken down, write to us.';

function MailLink() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-link hover:underline">
      {CONTACT_EMAIL}
    </a>
  );
}

/**
 * The page's end: one question about the PR a footer link came from, its two answers opening the same two forms as the
 * strip's buttons, and where to write. With no PR there is nothing to ask, and only the note is left.
 */
export function MaintainersFoot({ card }: { card: ContributePrCardFieldsFragment | null }) {
  if (!card) {
    return (
      <section
        id={FOOT_ID}
        data-foot=""
        aria-labelledby={`${FOOT_ID}-title`}
        className="flex scroll-mt-6 flex-col items-center gap-1.5 rounded-xl bg-muted/50 px-6 py-7 text-center"
      >
        <h2 id={`${FOOT_ID}-title`} className="text-[17px] font-semibold">
          Want to talk to us?
        </h2>
        <p className="text-sm text-muted-foreground">
          Write to <MailLink />. A person reads every message.
          <br />
          {COURSES_NOTE}
        </p>
      </section>
    );
  }
  const links = feedbackLinksOf(card);
  return (
    <section
      id={FOOT_ID}
      data-foot={card.attemptId}
      aria-labelledby={`${FOOT_ID}-title`}
      className="flex scroll-mt-6 flex-col items-center gap-6 rounded-xl bg-muted/50 px-6 py-11 text-center"
    >
      <div className="flex flex-col items-center gap-2">
        <h2 id={`${FOOT_ID}-title`} className={H2}>
          Did this pull request help?
        </h2>
        <p className="text-[15px] leading-relaxed break-words text-muted-foreground">
          <a
            href={prUrlOf(card)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground hover:underline"
          >
            {card.nameWithOwner}#{card.number}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          {card.title ? ` · ${card.title}` : null}
        </p>
      </div>
      <div className="flex w-full flex-wrap justify-center gap-3">
        <Button asChild variant="outline" size="lg" className="max-sm:min-h-11">
          <Link href={links.helped} prefetch={false}>
            <ThumbsUp aria-hidden="true" />
            Yes, it helped
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="max-sm:min-h-11">
          <Link href={links.notHelped} prefetch={false}>
            <ThumbsDown aria-hidden="true" />
            No, it did not
          </Link>
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Want to talk to us about something else? Write to <MailLink />. A person reads every message.
        <br />
        {COURSES_NOTE}
      </p>
    </section>
  );
}
