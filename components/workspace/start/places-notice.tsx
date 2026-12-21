'use client';

import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { WORKSPACE_ANCHORS } from '@/lib/workspace/paths';
import type { PlacesPart, PlacesWords } from '@/lib/workspace/start/places-words';

/**
 * One more place, saved from the notice itself: `saving` while the setting is sent, `saved` the limit it now holds,
 * `failed` the words of a save that did not go through, `kept` the notice as it was when saved, which stays in place
 * once the page reads the issue again with a free place.
 */
export type PlacesAllow = {
  saving: boolean;
  saved: number | null;
  failed: string | null;
  kept: PlacesWords | null;
  onAllow: (words: PlacesWords) => void;
};

const textLink = 'font-semibold text-link hover:underline';

function Parts({ parts }: { parts: PlacesPart[] }) {
  return parts.map((part, index) =>
    typeof part === 'string' ? (
      <span key={index}>{part}</span>
    ) : (
      <Link key={part.href} href={part.href} prefetch={false} className={textLink}>
        {part.label}
      </Link>
    ),
  );
}

const settingsLink = (
  <Link href={WORKSPACE_ANCHORS.attemptsRow} prefetch={false} className={textLink}>
    Settings
  </Link>
);

/**
 * Every place of the attempts at a time is taken: who holds each, that both agents share them, and one more place to
 * allow. Saving changes the notice in place: the button stays where it is, off, and the status line under the buttons
 * says what happened. `kept`: the issue was read again with a place free, and the notice says so. A save whose new
 * read still finds the old answer offers to read it again (`onCheckAgain`).
 */
export function PlacesNotice({
  words,
  allow,
  code,
  kept = false,
  onCheckAgain,
  checking = false,
}: {
  words: PlacesWords;
  allow?: PlacesAllow;
  /** The API's refusal, marked on the block; none once a place is free. */
  code?: string;
  kept?: boolean;
  onCheckAgain?: () => void;
  checking?: boolean;
}) {
  const next = words.allow;
  const saved = allow?.saved ?? null;
  // The limit this notice offers is already saved: its button stays off.
  const done = saved !== null && next !== null && saved >= next;
  const off = kept || done || !!allow?.saving;
  // Saved, but the page still has the answer from before it: a read that did not go through.
  const stale = !kept && done;
  return (
    <div
      data-start-refusal={code || undefined}
      data-places-saved={saved !== null ? '' : undefined}
      className="flex flex-col gap-3 rounded-xl border border-warning/30 bg-warning-soft px-4 py-3"
    >
      <p className="max-w-prose text-sm">
        <span className="font-semibold">
          <Parts parts={words.lead} />
        </span>{' '}
        {kept ? 'A place is free now: this one can start.' : <Parts parts={words.rest} />}
      </p>
      <div className="flex flex-wrap gap-2">
        {next === null ? null : allow ? (
          <Button
            size="sm"
            aria-disabled={off}
            data-off={off ? '' : undefined}
            className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
            onClick={() => {
              if (!off) allow.onAllow(words);
            }}
          >
            Allow {next} at a time
          </Button>
        ) : (
          <Button asChild size="sm">
            <Link href={WORKSPACE_ANCHORS.attemptsRow} prefetch={false}>
              Allow {next} at a time
            </Link>
          </Button>
        )}
        <Button asChild size="sm" variant="outline">
          <Link href={words.runs.href} prefetch={false}>
            {words.runs.label}
          </Link>
        </Button>
      </div>
      {/* One live region, always there: only its words change. */}
      <p role="status" className="text-sm empty:hidden" data-places-status="">
        {allow?.saving ? (
          'Saving…'
        ) : allow?.failed ? (
          <span className="text-destructive">
            {allow.failed} You can change it in {settingsLink}.
          </span>
        ) : saved !== null ? (
          <span className="text-muted-foreground">
            Saved: {saved} at a time. You can change it in {settingsLink}.
          </span>
        ) : null}
      </p>
      {stale && onCheckAgain && !checking ? (
        <Button size="sm" variant="outline" className="self-start" onClick={onCheckAgain}>
          Check again
        </Button>
      ) : null}
    </div>
  );
}
