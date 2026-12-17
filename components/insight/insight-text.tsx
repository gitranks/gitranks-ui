import { memo } from 'react';

import { Link } from '@/components/link/link';
import { type InsightsQuery, SegmentType } from '@/types/generated/graphql';

type InsightTextData = Pick<InsightsQuery['insights'][number], 'segments' | 'entities'>;

/**
 * The entities JSON (`{ [entityKey]: { github } }`, `{ [entityKey]: { url } }`) as this component has always read it,
 * unchecked: a missing mention links to `/profile/undefined`, a missing link reaches `Link` with no `href`, and a null
 * map throws. Kept as it is here; narrowing it changes what renders, so that is its own change.
 */
type EntityMaps = { mentions: Record<string, { github?: string }>; links: Record<string, { url: string }> };

type InsightTextProps = {
  insight: InsightTextData;
};

const InsightText: React.FC<InsightTextProps> = ({ insight }) => {
  const { segments } = insight;
  const entities = insight.entities as EntityMaps | null | undefined;

  return segments.map((segment) => {
    if (!segment) return null;

    if (segment.type === SegmentType.Mention) {
      const githubHandle = entities?.mentions[segment.entityKey!]?.github;
      return (
        <Link
          key={`${segment.type}-${segment.entityKey}`}
          href={`/profile/${githubHandle}`}
          className="text-foreground hover:text-foreground/80"
        >
          {segment.text}
        </Link>
      );
    }

    if (segment.type === SegmentType.Link) {
      const link = entities?.links[segment.entityKey!]?.url;
      return (
        <Link
          key={`${segment.type}-${segment.entityKey}`}
          href={link!}
          className="text-foreground hover:text-foreground/80"
        >
          {segment.text}
        </Link>
      );
    }

    if (segment.type === SegmentType.Text) {
      return segment.text;
    }

    return null;
  });
};

export default memo(InsightText);
