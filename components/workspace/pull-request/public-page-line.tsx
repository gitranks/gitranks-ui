'use client';

import Link from 'next/link';

import { prTimelinePath } from '@/lib/workspace/pr-timeline-path';

/**
 * The fix's public page, for a pull request whose approval carried the choice: whether it shows, a link while it does,
 * and the switch to hide it or show it again.
 */
export function TimelineLine({
  pr,
  shown,
  pending,
  onSwitch,
}: {
  pr: { nameWithOwner: string; number: number };
  shown: boolean;
  pending: boolean;
  onSwitch: () => void;
}) {
  return (
    <p
      className="-mt-2 m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground"
      data-public-page={shown ? 'shown' : 'hidden'}
    >
      <span>{shown ? 'Its public page shows how it was made.' : 'Its public page is hidden.'}</span>
      {shown ? (
        <Link
          href={prTimelinePath(pr)}
          prefetch={false}
          className="inline-flex items-center font-medium text-link hover:underline max-sm:min-h-11"
        >
          See it
        </Link>
      ) : null}
      <button
        type="button"
        className="hover:underline disabled:opacity-50 max-sm:min-h-11"
        disabled={pending}
        data-switch-public-page={shown ? 'hide' : 'show'}
        onClick={onSwitch}
      >
        {shown ? 'Hide its public page' : 'Show its public page again'}
      </button>
    </p>
  );
}
