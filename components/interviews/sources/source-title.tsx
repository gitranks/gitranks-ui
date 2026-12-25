import { ExternalLink } from 'lucide-react';

import type { InterviewSourceFieldsFragment } from '@/lib/interviews/graphql/public.generated';
import { sourceTitleOf } from '@/lib/interviews/sources';

/** A source's title, which opens it in a new tab; plain words for a source with no address (its site allows no link). */
export function SourceTitle({ source }: Readonly<{ source: InterviewSourceFieldsFragment }>) {
  if (!source.url) return <span className="self-start text-sm font-medium">{sourceTitleOf(source)}</span>;
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-link hover:underline"
    >
      {sourceTitleOf(source)}
      <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
    </a>
  );
}
