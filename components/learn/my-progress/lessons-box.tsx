import { Box, DEPTH_CLASS, Swatch } from './progress-frame';
import { countWords } from '@/lib/learn/course';
import { type DepthRow, KNOWN_ONLY_LINE, type LessonsBox, lessonsBoxWords } from '@/lib/learn/my-progress';

/** A row of the box "Lessons": its colour, its name and what it means, its bar, its count. */
function DepthLine({ row }: { row: DepthRow }) {
  return (
    <li className="flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:gap-3" data-depth-row={row.kind}>
      <span className="flex items-center gap-2 sm:w-[230px] sm:flex-none">
        <Swatch kind={row.kind} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-medium text-foreground">{row.label}</span>
          <span className="text-xs text-muted-foreground">{row.hint}</span>
        </span>
        <span className="flex-none font-mono font-semibold tabular-nums sm:hidden">{countWords(row.count)}</span>
      </span>
      <span
        className="flex h-2 w-full min-w-0 flex-none overflow-hidden rounded-full bg-muted sm:w-auto sm:flex-1"
        aria-hidden="true"
      >
        <span className={DEPTH_CLASS[row.kind]} style={{ width: `${row.share}%` }} />
      </span>
      <span className="hidden w-9 flex-none text-right font-mono font-semibold tabular-nums sm:block">
        {countWords(row.count)}
      </span>
    </li>
  );
}

/** The box "Lessons": the lessons learned and a row for each depth with something in it, then marked as known apart. */
export function LessonsBoxView({ box }: { box: LessonsBox }) {
  const count = box.kind === 'learned' ? box.learned : box.known;
  return (
    <Box id="my-progress-lessons" title="Lessons">
      <p className="m-0 flex items-baseline gap-2" data-lessons-headline="">
        <span className="text-3xl font-bold tracking-tight tabular-nums">{countWords(count)}</span>
        <span className="text-sm text-muted-foreground">{lessonsBoxWords(box)}</span>
      </p>
      {box.kind === 'known' ? (
        <p className="m-0 text-sm text-muted-foreground">{KNOWN_ONLY_LINE}</p>
      ) : (
        <>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {box.depths.map((row) => (
              <DepthLine key={row.kind} row={row} />
            ))}
          </ul>
          {box.known ? (
            <ul className="m-0 flex list-none flex-col border-t p-0 pt-3">
              <DepthLine row={box.known} />
            </ul>
          ) : null}
        </>
      )}
    </Box>
  );
}
