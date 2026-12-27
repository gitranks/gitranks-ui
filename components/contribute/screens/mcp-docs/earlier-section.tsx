import { SiteText } from './site-text';
import { DocSection } from '@/components/contribute/screens/public-pages';
import { MCP_DOC_EARLIER } from '@/lib/contribute/mcp-docs';

/** The plugin before version 1.0, for a person whose plugin directory still installs it. */
export function EarlierSection() {
  const { title, text, points, update } = MCP_DOC_EARLIER;
  return (
    <DocSection id="version-0-9" title={title} text={text}>
      <ul className="flex list-disc flex-col gap-2 pl-5">
        {points.map((point) => (
          <li key={point}>
            <SiteText text={point} />
          </li>
        ))}
      </ul>
      <p>{update}</p>
    </DocSection>
  );
}
