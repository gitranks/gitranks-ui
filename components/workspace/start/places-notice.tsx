'use client';

import { LoaderCircle } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { WORKSPACE_ANCHORS } from '@/lib/workspace/paths';
import type { PlacesPart, PlacesWords } from '@/lib/workspace/places-words';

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

/**
 * Every place of the attempts at a time is taken: who holds each, that both agents share them, and one more place to
 * allow. The button stays where it is once saved, off, and the status comes under the buttons.
 */
export function PlacesNotice({ words, allow, code }: { words: PlacesWords; allow?: PlacesAllow; code: string }) {
  const next = words.allow;
  const saved = !!allow && next !== null && allow.saved === next;
  return (
    <div
      role="status"
      data-start-refusal={code}
      data-places-saved={saved ? '' : undefined}
      className="flex flex-col gap-3 rounded-xl border border-warning/30 bg-warning-soft px-4 py-3"
    >
      <p className="max-w-prose text-sm">
        <span className="font-semibold">
          <Parts parts={words.lead} />
        </span>{' '}
        <Parts parts={words.rest} />
      </p>
      <div className="flex flex-wrap gap-2">
        {next === null ? null : allow ? (
          <Button size="sm" disabled={allow.saving || saved} onClick={() => allow.onAllow(words)}>
            {allow.saving ? <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" /> : null}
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
      {saved ? (
        <p className="text-sm text-muted-foreground" data-places-status="">
          Saved: {next} at a time. You can change it in{' '}
          <Link href={WORKSPACE_ANCHORS.attemptsRow} prefetch={false} className={textLink}>
            Settings
          </Link>
          .
        </p>
      ) : allow?.failed ? (
        <p className="text-sm text-destructive" data-places-status="">
          {allow.failed}
        </p>
      ) : null}
    </div>
  );
}
