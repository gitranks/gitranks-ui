import { memo } from 'react';

import { Link } from '@/components/shared/link/link';
import { SegmentType } from '@/types/generated/graphql';
import type { InsightsQuery } from '@/types/generated/operations';

type InsightTextData = Pick<InsightsQuery['insights'][number], 'segments' | 'entities'>;

/** The entities JSON: `{ mentions: { [entityKey]: { github } }, links: { [entityKey]: { url } } }`, unchecked. */
type EntityMaps = {
  mentions?: Record<string, { github?: unknown } | null> | null;
  links?: Record<string, { url?: unknown } | null> | null;
};

/** A non-empty string or a finite number as text; null for anything else. */
const textOf = (value: unknown): string | null =>
  typeof value === 'string' && value
    ? value
    : typeof value === 'number' && Number.isFinite(value)
      ? String(value)
      : null;

type InsightTextProps = {
  insight: InsightTextData;
};

const InsightText: React.FC<InsightTextProps> = ({ insight }) => {
  const { segments } = insight;
  const entities = insight.entities as EntityMaps | null | undefined;

  return segments.map((segment) => {
    if (!segment) return null;

    // A mention or a link whose entity is missing shows as plain text rather than a broken link.
    if (segment.type === SegmentType.Mention) {
      const githubHandle = segment.entityKey ? textOf(entities?.mentions?.[segment.entityKey]?.github) : null;
      if (!githubHandle) return segment.text;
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
      const link = segment.entityKey ? textOf(entities?.links?.[segment.entityKey]?.url) : null;
      if (!link) return segment.text;
      return (
        <Link
          key={`${segment.type}-${segment.entityKey}`}
          href={link}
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
