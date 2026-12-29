'use client';

import { Fragment, useState } from 'react';

import { PrepSiteTag } from './prep-site-tag';
import { SourceTitle } from './source-title';
import type { InterviewSourceFieldsFragment } from '@/lib/interviews/graphql/public.generated';
import { isPrepSite, sourceLineOf } from '@/lib/interviews/sources';

/** How many sources a list shows before "N more sources". */
export const SOURCES_SHOWN = 4;

/** One source: its title, and under it its site (with its tag when that is a prep site), what it is and when. */
function SourceRow({
  source,
  company,
  hidden,
}: Readonly<{ source: InterviewSourceFieldsFragment; company: string; hidden: boolean }>) {
  const line = sourceLineOf(source, company);
  return (
    <li className="flex flex-col gap-0.5" data-source={source.id} hidden={hidden}>
      <SourceTitle source={source} />
      <span className="text-xs text-muted-foreground">
        {line.map((part, index) => (
          <Fragment key={index}>
            {index > 0 && <span aria-hidden="true"> · </span>}
            {part}
            {index === 0 && isPrepSite(source) && (
              <>
                {' '}
                <PrepSiteTag />
              </>
            )}
          </Fragment>
        ))}
      </span>
    </li>
  );
}

/**
 * A fact's or a section's sources, as they open in place: the first few, then "N more sources", which shows the rest
 * where it stands: they are in the page from the start, only hidden. Nothing is drawn with no source.
 */
export function SourceList({
  sources,
  company,
  shown = SOURCES_SHOWN,
}: Readonly<{ sources: readonly InterviewSourceFieldsFragment[]; company: string; shown?: number }>) {
  const [all, setAll] = useState(false);
  if (!sources.length) return null;
  const more = all ? 0 : sources.length - shown;
  return (
    <>
      <ul className="m-0 flex list-none flex-col gap-3 p-0" data-source-list="">
        {sources.map((source, index) => (
          <SourceRow key={source.id} source={source} company={company} hidden={!all && index >= shown} />
        ))}
      </ul>
      {more > 0 && (
        <button
          type="button"
          onClick={() => setAll(true)}
          className="self-start text-xs text-muted-foreground hover:underline"
        >
          {more} more {more === 1 ? 'source' : 'sources'}
        </button>
      )}
    </>
  );
}
