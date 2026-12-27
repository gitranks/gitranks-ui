import type { IssuePageFieldsFragment } from '@/lib/workspace/graphql/issue-page.generated';
import { issueScoreTextOf, pointsTextOf } from '@/lib/workspace/issue/issue-class';

/** An issue's score as a list's row shows it: the number alone. */
export type IssueScoreShown = { value: number };

/**
 * The score beside the issue's word: the number, which a screen reader hears as "Score 62". `named`: with no word
 * beside it, "Score" is written for everyone.
 */
export function IssueScoreValue({ score, named = false }: { score: IssueScoreShown; named?: boolean }) {
  return (
    <span title={issueScoreTextOf(score.value)} data-issue-score="">
      <span className={named ? undefined : 'sr-only'}>Score </span>
      <span className="font-mono tabular-nums">{score.value}</span>
    </span>
  );
}

/** The dot between the word and the score: "Bug · 62". */
export const ScoreDot = () => <span aria-hidden="true">·</span>;

/**
 * What the score is made of, closed: each line with its points, then what is not counted yet. Nothing for a score
 * with neither.
 */
export function IssueScoreLines({ score }: { score: IssuePageFieldsFragment['issueScore'] }) {
  if (!score || !(score.lines.length || score.missing.length)) return null;
  return (
    <details className="group text-sm" data-score-lines="">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-x-1.5 self-start rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:min-h-0 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="transition-transform group-open:rotate-90 motion-reduce:transition-none">
          ›
        </span>
        <span className="font-medium text-foreground/80">What the score is made of</span>
      </summary>
      <div className="mt-2 flex flex-col gap-1.5 rounded-lg bg-muted/50 p-3">
        {score.lines.length ? (
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {score.lines.map((line, index) => (
              <li key={`${index}-${line.text}`} className="flex items-baseline justify-between gap-x-4">
                <span>{line.text}</span>{' '}
                <span className="font-mono whitespace-nowrap tabular-nums">{pointsTextOf(line.points)}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {score.missing.map((sentence) => (
          <p key={sentence} className="m-0 text-xs text-muted-foreground">
            {sentence}
          </p>
        ))}
      </div>
    </details>
  );
}
