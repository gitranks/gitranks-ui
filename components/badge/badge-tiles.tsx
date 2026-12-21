import type { CSSProperties, FC } from 'react';

import type { BadgeTile } from '@/badge/v3/tiles';
import { Link } from '@/components/shared/link/link';
import { cn } from '@/lib/utils';

const IMAGE_PROPS = { loading: 'lazy', decoding: 'async' } as const;

/**
 * Both drawings of an Auto badge, by its real URL: the site's theme shows one, and a hidden lazy image is not fetched.
 */
export const BadgeImages: FC<{ tile: BadgeTile; className?: string; style?: CSSProperties }> = ({
  tile,
  className,
  style,
}) => {
  const size = tile.size ?? undefined;

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- live badge images */}
      <img
        src={tile.src.light}
        alt={tile.alt}
        width={size?.width}
        height={size?.height}
        className={cn(className, 'dark:hidden')}
        style={style}
        {...IMAGE_PROPS}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- live badge images */}
      <img
        src={tile.src.dark}
        alt={tile.alt}
        width={size?.width}
        height={size?.height}
        className={cn(className, 'hidden dark:block')}
        style={style}
        {...IMAGE_PROPS}
      />
    </>
  );
};

/**
 * One badge, drawn by its real URL, as a link into the builder; `action` says where it leads ("Get the code" by
 * default). Both drawings of Auto are in the page and the site's theme shows one; a hidden lazy image is not fetched.
 */
export const BadgeTileLink: FC<{ tile: BadgeTile; action?: string }> = ({ tile, action = 'Get the code' }) => {
  const shield = tile.format === 'shield';
  const size = tile.size ?? undefined;
  const imageClass = shield ? 'h-auto w-auto max-w-full' : 'h-auto w-full';
  const style = size ? { maxWidth: size.width } : undefined;

  return (
    <Link
      href={tile.href}
      rel="nofollow"
      title={action}
      className={cn(
        'flex min-h-11 items-center justify-center rounded-lg border bg-background p-2.5 no-underline',
        'transition-colors hover:border-primary/60 hover:bg-muted/40',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      )}
    >
      <BadgeImages tile={tile} className={imageClass} style={style} />
      <span className="sr-only"> – {action.toLowerCase()}</span>
    </Link>
  );
};

/** Shields in a grid of small tiles, then cards, then charts, each side by side where they fit. */
export const BadgeTiles: FC<{ tiles: BadgeTile[]; action?: string; className?: string }> = ({
  tiles,
  action,
  className,
}) => {
  const shields = tiles.filter(({ format }) => format === 'shield');
  const cards = tiles.filter(({ format }) => format === 'card');
  const charts = tiles.filter(({ format }) => format === 'chart');

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {!!shields.length && (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-2">
          {shields.map((tile) => (
            <li key={tile.key} className="grid">
              <BadgeTileLink tile={tile} action={action} />
            </li>
          ))}
        </ul>
      )}
      {!!cards.length && (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,360px),1fr))] gap-2">
          {cards.map((tile) => (
            <li key={tile.key} className="grid">
              <BadgeTileLink tile={tile} action={action} />
            </li>
          ))}
        </ul>
      )}
      {!!charts.length && (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,560px),1fr))] gap-2">
          {charts.map((tile) => (
            <li key={tile.key} className="grid">
              <BadgeTileLink tile={tile} action={action} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
