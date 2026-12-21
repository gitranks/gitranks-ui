import { SiteText } from './site-text';
import type { McpDocTrouble } from '@/lib/contribute/mcp-docs';

/** Problems as a list of terms: what goes wrong, then what to do. */
export function Troubles({ troubles }: { troubles: readonly McpDocTrouble[] }) {
  return (
    <dl className="flex flex-col gap-3">
      {troubles.map(({ title, text }) => (
        <div key={title} className="flex flex-col gap-1">
          <dt className="font-semibold">{title}</dt>
          <dd className="text-muted-foreground">
            <SiteText text={text} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
