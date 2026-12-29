'use client';

import { useId } from 'react';

import { AdaptiveTooltip } from '@/components/shared/adaptive-tooltip';
import { Badge } from '@/components/ui/badge';
import { PREP_SITE_NOTE, PREP_SITE_WORDS } from '@/lib/interviews/sources';

/**
 * "Prep site", small and grey, after the name of a site that sells interview preparation. Its one sentence opens on
 * hover and focus, or on a tap, and is the tag's description for screen readers whether open or not. The area that takes
 * a tap is larger than the tag, away from the source's link above it.
 */
export function PrepSiteTag() {
  const id = useId();
  return (
    <>
      <AdaptiveTooltip
        trigger={
          <button
            type="button"
            aria-describedby={id}
            data-prep-site=""
            className="relative inline-flex cursor-help rounded-full align-baseline outline-none after:absolute after:-inset-x-2 after:top-0 after:-bottom-2.5 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <Badge variant="secondary" className="px-1.5 py-0 text-[11px] text-muted-foreground">
              {PREP_SITE_WORDS}
            </Badge>
          </button>
        }
      >
        <p className="max-w-72">{PREP_SITE_NOTE}</p>
      </AdaptiveTooltip>
      <span id={id} hidden>
        {PREP_SITE_NOTE}
      </span>
    </>
  );
}
