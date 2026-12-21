'use client';

import { Check } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';

import { useBadgeCheck } from '@/components/badge/use-badge-check';
import { BusyLabel } from '@/components/shared/refresh/busy-label';
import { Button } from '@/components/ui/button';
import { BADGE_CHECK_COPY, badgeCheckViewOf } from '@/lib/badge/badge-check';
import type { BadgeCheckKind } from '@/lib/daily-updates/daily-updates.types';

type DailyUpdatesCardProps = {
  kind: BadgeCheckKind;
  /** The profile's login, the repository's `owner/name` or the package's `<registry>/<name>`, as GitRanks stores it. */
  name: string;
  /** A package's publishing repository, whose README holds its badge, when known. */
  repository?: string | null;
};

/**
 * "Get daily updates", under the badge's code: a profile or repository with a GitRanks badge in its README updates
 * every day, and so does a package with its badge in its repository's README; "Check my badge" reads the README now
 * instead of waiting for GitHub to load the badge. No sign-in.
 */
export function DailyUpdatesCard({ kind, name, repository }: Readonly<DailyUpdatesCardProps>) {
  const headingId = useId();
  const { result, checking, check } = useBadgeCheck(kind, name);
  const view = badgeCheckViewOf(kind, name, result, Date.now(), repository);
  // The answer to a press that leaves no button (found, no README to check, the limit) takes the focus the button had,
  // so it does not fall back to the page.
  const textRef = useRef<HTMLParagraphElement>(null);
  const pressed = useRef(false);
  useEffect(() => {
    if (checking) {
      pressed.current = true;
      return;
    }
    if (pressed.current && result) {
      pressed.current = false;
      if (!view.action) textRef.current?.focus();
    }
  }, [checking, result, view.action]);

  return (
    <section className="flex flex-col gap-3 rounded-lg border bg-card p-4" aria-labelledby={headingId}>
      <h2 id={headingId} className="text-sm font-semibold">
        {BADGE_CHECK_COPY.heading}
      </h2>
      <div aria-live="polite" className="flex flex-col gap-3">
        {view.state === 'found' ? (
          <p ref={textRef} tabIndex={-1} className="flex items-center gap-2 text-sm font-medium outline-none">
            <Check className="size-4 shrink-0" aria-hidden />
            <span>{view.text}</span>
          </p>
        ) : (
          <p ref={textRef} tabIndex={-1} className="text-sm outline-none">
            {view.text}
          </p>
        )}
        {view.action && (
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" variant="outline" size="sm" disabled={checking} onClick={check}>
              {checking ? <BusyLabel label={BADGE_CHECK_COPY.checking} /> : view.action}
            </Button>
          </div>
        )}
        {view.note && <p className="text-xs text-muted-foreground">{view.note}</p>}
      </div>
    </section>
  );
}
