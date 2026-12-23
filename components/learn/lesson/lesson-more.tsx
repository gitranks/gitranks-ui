import type { Route } from 'next';
import Link from 'next/link';

import { checkedDateOf } from '@/lib/learn/lesson-page';

export { LessonNeighbours } from './lesson-neighbours';

/**
 * The addresses the footer links to: the lesson's Markdown copy (only once the page serves one), and where a mistake
 * is reported.
 */
export type LessonFooterLinks = { markdown?: string; report: string };

/** The company whose own course the lesson is of: its page in Interviews, and the words of the link. */
export type LessonCompanyLink = { href: string; words: string };

/**
 * The line under the lesson: who wrote it, when it was last checked, its Markdown copy, and a way to report a mistake.
 * Under it, in a company's own course, the way to the company's interview plans, and the notice the company asks for
 * beside its name.
 */
export function LessonFooter({
  changedAt,
  links,
  company,
  legalNotice,
}: {
  changedAt: string;
  links: LessonFooterLinks;
  company?: LessonCompanyLink;
  legalNotice?: string;
}) {
  const checked = checkedDateOf(changedAt);
  const line = (
    <p className="m-0 text-xs text-muted-foreground" data-lesson-footer="">
      Written and checked by GitRanks{checked ? ` · last checked ${checked}` : ''} ·{' '}
      {links.markdown ? (
        <>
          <a href={links.markdown} className="hover:underline">
            Markdown version
          </a>{' '}
          ·{' '}
        </>
      ) : null}
      <a href={links.report} className="hover:underline">
        Report a mistake
      </a>
    </p>
  );
  if (!legalNotice && !company) return line;
  return (
    <div className="flex flex-col gap-1.5">
      {line}
      {company ? (
        <p className="m-0 text-xs text-muted-foreground" data-lesson-company="">
          The rounds this lesson prepares for:{' '}
          <Link href={company.href as Route} className="font-medium text-foreground hover:underline">
            {company.words}
          </Link>
        </p>
      ) : null}
      {legalNotice ? (
        <p className="m-0 text-xs text-muted-foreground" data-legal-notice="">
          {legalNotice}
        </p>
      ) : null}
    </div>
  );
}
