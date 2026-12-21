'use client';

import { useTheme } from 'next-themes';

import { previewSrc } from '../utils/preview-src';
import type { BadgeDefinition } from '@/badge/v3/catalogue.types';
import type { EntityFacts } from '@/badge/v3/facts';
import type { Theme } from '@/badge/v3/types';
import type { Style } from '@/lib/badge/builder-state';
import { cn } from '@/lib/utils';

/** The site's theme as the visitor sees it. */
export function usePageTheme(): Theme {
  const { resolvedTheme } = useTheme();
  return resolvedTheme === 'dark' ? 'dark' : 'light';
}

/** The real badge image, drawn by the same renderer a README gets. */
export function BadgeImage({
  facts,
  badge,
  style,
  theme,
  alt,
  className,
}: Readonly<{
  facts: EntityFacts;
  badge: BadgeDefinition;
  style: Style;
  theme: Theme;
  alt: string;
  className?: string;
}>) {
  const size = badge.size;
  return (
    <img
      src={previewSrc(facts, badge, style, theme)}
      alt={alt}
      width={size?.width}
      height={badge.format === 'shield' ? 20 : size?.height}
      loading="lazy"
      decoding="async"
      className={cn(
        badge.format === 'shield' ? 'h-5 w-auto max-w-full object-contain object-left' : 'h-auto w-full',
        className,
      )}
    />
  );
}
