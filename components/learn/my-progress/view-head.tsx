import Link from 'next/link';
import type { ReactNode } from 'react';

import { MY_PROGRESS_VIEWS, type MyProgressView, myProgressPath } from '@/lib/learn/my-progress';
import { cn } from '@/lib/utils';

/** The two views' switch: links, so a view has its own address; the current one marked. */
export function ViewSwitch({ view }: { view: MyProgressView }) {
  return (
    <nav aria-label="What to list" className="w-full sm:w-auto">
      <ul className="m-0 grid w-full list-none grid-cols-2 gap-0.5 rounded-lg border bg-card p-0.5 sm:inline-flex sm:w-auto">
        {MY_PROGRESS_VIEWS.map((each) => (
          <li key={each.view}>
            <Link
              href={myProgressPath({ view: each.view })}
              scroll={false}
              aria-current={each.view === view ? 'page' : undefined}
              className={cn(
                'flex items-center justify-center rounded-md px-3 py-1.5 text-center text-xs whitespace-nowrap max-sm:min-h-11 sm:py-1',
                each.view === view
                  ? 'bg-muted font-semibold text-foreground'
                  : 'font-medium text-muted-foreground hover:text-foreground',
              )}
              data-view={each.view}
            >
              {each.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The line beside the switch, and the switch: "3 courses started, 1 of them finished" on Courses. */
export function ViewHead({ view, line }: { view: MyProgressView; line: ReactNode }) {
  return (
    <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-3">
      {/* The view's heading, for moving by headings: the course cards and History's days sit under it, not "Days". */}
      <h2 className="sr-only">{MY_PROGRESS_VIEWS.find((each) => each.view === view)?.label}</h2>
      <p className="m-0 text-sm text-muted-foreground max-sm:order-2" data-view-line="">
        {line}
      </p>
      <ViewSwitch view={view} />
    </div>
  );
}
