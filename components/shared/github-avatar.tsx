import Image from 'next/image';
import type { FC } from 'react';

import { cn } from '@/lib/utils';

/** The avatar URL asking GitHub for `px` pixels; null when it is missing or not an absolute URL. */
const sizedAvatarUrl = (url: string | null | undefined, px: number) => {
  if (!url) return null;
  try {
    const src = new URL(url);
    src.searchParams.set('s', String(px));
    return src.toString();
  } catch {
    return null;
  }
};

/**
 * A GitHub avatar loaded straight from GitHub's image CDN at twice its display size. The landing
 * shows the same avatars to every visitor, so sending them through our image optimizer would cost a
 * request to our server per avatar per new visitor.
 */
// Always shown next to the login, so the image itself is decorative.
export const GithubAvatar: FC<{ url?: string | null; size?: number; className?: string; eager?: boolean }> = ({
  url,
  size = 24,
  className,
  eager = false,
}) => {
  const src = sizedAvatarUrl(url, size * 2);

  if (!src) {
    return (
      <span
        className={cn('inline-block shrink-0 rounded-full bg-muted', className)}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <Image
      unoptimized
      src={src}
      alt=""
      width={size}
      height={size}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={cn('shrink-0 rounded-full bg-muted', className)}
    />
  );
};
