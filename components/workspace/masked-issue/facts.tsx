import { Bug, Check, FileText, FlaskConical, Gauge, type LucideIcon, Shield, Sparkles, Wrench } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { type IssueScoreShown, IssueScoreValue, ScoreDot } from './issue-score';
import { RepoTierIcon } from '@/components/rankings/repo-tier-icon/repo-tier-icon';
import { tierStrongTextClass } from '@/components/rankings/tier-chip';
import { cn } from '@/lib/utils';
import type { IssueHintFieldsFragment, MaskedIssueFieldsFragment } from '@/lib/workspace/graphql/issue-page.generated';
import { type IssueClassWord, issueWordOf } from '@/lib/workspace/issue/issue-class';
import {
  hintsShownOf,
  hintTextOf,
  ISSUE_KINDS,
  type IssueKind,
  issueKindOf,
  issueLanguageColorOf,
  projectTierNameOf,
  sizeWordOf,
} from '@/lib/workspace/issue/masked-issue';

/** The icon of each word an issue can show: its class's, or its kind's. */
const WORD_ICONS: Record<IssueClassWord | (typeof ISSUE_KINDS)[IssueKind], LucideIcon> = {
  Security: Shield,
  Bug,
  Improvement: Sparkles,
  Feature: Sparkles,
  Docs: FileText,
  Tests: FlaskConical,
  Refactor: Wrench,
  Performance: Gauge,
};

/** One fact in one shape: a quiet word, then its mark and its value. */
function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap" data-fact={name.toLowerCase()}>
      <span>{name}</span>
      <span className="inline-flex items-center gap-1 font-medium text-foreground">{children}</span>
    </span>
  );
}

/**
 * The line of facts of a masked issue, each a quiet word then its mark and value, 24 px apart: the language with its
 * colour dot, the size letter, the kind with its icon (the class's word in its place where there is one, the score
 * beside it), and the project's rank tier, its glyph and name in the tier's colour.
 * A fact the issue does not have is left out.
 */
export function MaskedIssueFacts({
  issue,
  score,
  colors,
  className,
}: {
  issue: Pick<MaskedIssueFieldsFragment, 'language' | 'size' | 'kind' | 'issueClass' | 'projectTier'>;
  /** The issue's score, where the API gives one. */
  score?: IssueScoreShown | null;
  /** The viewer's own language colours, by lower-case name, over GitHub's. */
  colors?: Readonly<Record<string, string>>;
  className?: string;
}) {
  const kind = issueKindOf(issue.kind);
  const word = issueWordOf(issue.issueClass, kind ? ISSUE_KINDS[kind] : null);
  const WordIcon = word ? WORD_ICONS[word] : null;
  const sizeWord = sizeWordOf(issue.size);
  const tierName = projectTierNameOf(issue.projectTier);
  return (
    <div
      className={cn('flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-muted-foreground', className)}
      data-masked-facts=""
    >
      {issue.language ? (
        <Fact name="Language">
          <span
            aria-hidden="true"
            className="inline-block size-2.5 shrink-0 rounded-full"
            style={{ background: issueLanguageColorOf(issue.language, colors) }}
          />
          {issue.language}
        </Fact>
      ) : null}
      {sizeWord ? (
        <Fact name="Size">
          <span title={sizeWord}>
            <span aria-hidden="true">{issue.size}</span>
            <span className="sr-only">{sizeWord}</span>
          </span>
        </Fact>
      ) : null}
      {word && WordIcon ? (
        <Fact name="Kind">
          <WordIcon aria-hidden="true" className="size-3.5 shrink-0" />
          {word}
          {score ? (
            <>
              <ScoreDot />
              <IssueScoreValue score={score} />
            </>
          ) : null}
        </Fact>
      ) : score ? (
        <Fact name="Score">
          <span className="font-mono tabular-nums">{score.value}</span>
        </Fact>
      ) : null}
      {issue.projectTier && tierName ? (
        <Fact name="Rank tier">
          <span
            className={cn('inline-flex items-center gap-1', tierStrongTextClass(issue.projectTier))}
            data-tier-name=""
          >
            <RepoTierIcon tier={issue.projectTier} className="size-3.5" />
            {tierName}
          </span>
        </Fact>
      ) : null}
    </div>
  );
}

/** Up to two good signs, each with a small green check; nothing when there are none. */
export function IssueHints({ hints, extra = [] }: { hints: readonly IssueHintFieldsFragment[]; extra?: string[] }) {
  const lines = [...hintsShownOf(hints).map(hintTextOf), ...extra];
  if (!lines.length) return null;
  return (
    <ul
      className="m-0 flex list-none flex-wrap items-center gap-x-4 gap-y-1 p-0 text-xs text-muted-foreground"
      data-hints=""
    >
      {lines.map((line) => (
        <li key={line} className="inline-flex items-center gap-1 whitespace-nowrap">
          <Check aria-hidden="true" className="size-3 shrink-0 text-positive" />
          {line}
        </li>
      ))}
    </ul>
  );
}

/** The lesson an issue uses or teaches, when there is one. */
export type MaskedIssueLesson = {
  title: string;
  href?: Route | null;
  /** The person learned it already ("Uses"), or it is new for them ("Teaches"). */
  learned: boolean;
};

/** "Uses Find duplicates in one pass with a set, which you learned." */
export function LessonLine({ lesson }: { lesson: MaskedIssueLesson }) {
  const name = lesson.href ? (
    <Link href={lesson.href} prefetch={false} className="font-medium text-foreground hover:underline">
      {lesson.title}
    </Link>
  ) : (
    <span className="font-medium text-foreground">{lesson.title}</span>
  );
  return (
    <span className="text-sm text-muted-foreground" data-lesson="">
      {lesson.learned ? 'Uses ' : 'Teaches '}
      {name}
      {lesson.learned ? ', which you learned.' : ', which is new for you.'}
    </span>
  );
}

/** The Enter key on the page's main button, as the boards draw it; not on a phone. */
export function EnterKey() {
  return (
    <span
      aria-hidden="true"
      className="ml-1 hidden h-5 items-center rounded border border-current px-1 font-mono text-[11px] opacity-70 pointer-fine:inline-flex"
    >
      ⏎
    </span>
  );
}
