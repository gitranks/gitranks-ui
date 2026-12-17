import { memo } from 'react';

import { Link } from '@/components/link/link';
import { type InsightsQuery, SegmentType } from '@/types/generated/graphql';
import { isObject } from '@/utils/is-object';

type InsightTextData = Pick<InsightsQuery['insights'][number], 'segments' | 'entities'>;

/** A string field of one entry in an entities JSON map (`{ [entityKey]: { github } }`), or undefined. */
const entityField = (map: unknown, key: string | null | undefined, field: string): string | undefined => {
  if (!key || !isObject<Record<string, unknown>>(map)) return undefined;
  const entry = map[key];
  const value = isObject<Record<string, unknown>>(entry) ? entry[field] : undefined;
  return typeof value === 'string' ? value : undefined;
};

type InsightTextProps = {
  insight: InsightTextData;
};

const InsightText: React.FC<InsightTextProps> = ({ insight }) => {
  const { segments, entities } = insight;

  return segments.map((segment) => {
    if (!segment) return null;

    if (segment.type === SegmentType.Mention) {
      const githubHandle = entityField(entities?.mentions, segment.entityKey, 'github');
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
      const link = entityField(entities?.links, segment.entityKey, 'url');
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
