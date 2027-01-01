'use client';

import { type RefObject, useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Whether the card's buttons have scrolled away above the window, while the change below is read: then the bar at the
 * window's foot carries them. Off where the browser cannot tell.
 */
export function useScrolledPast(ref: RefObject<HTMLElement | null>) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const watch = new IntersectionObserver(([entry]) =>
      setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0),
    );
    watch.observe(node);
    return () => watch.disconnect();
  }, [ref]);
  return past;
}

/**
 * The card's two buttons at the foot of the window, once the card has scrolled away: the same send, and "Send it
 * back" which takes the person up to the card's field. Nothing new happens here; the card says how it went.
 */
export function ApproveBar({
  shown,
  button,
  ready,
  sending,
  line,
  warn = false,
  onSend,
  onSendBack,
}: {
  shown: boolean;
  button: string;
  ready: boolean;
  sending: boolean;
  /** What stands now, in a few words. */
  line: string;
  /** The line says what blocks the send or why it failed: shown on a phone too. */
  warn?: boolean;
  onSend: () => void;
  onSendBack?: () => void;
}) {
  if (!shown) return null;
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 shadow-[0_-6px_16px_-8px_rgb(0_0_0/0.25)] backdrop-blur"
      data-approve-bar=""
    >
      <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center gap-3 px-4 py-3">
        <span
          role={warn ? 'status' : undefined}
          className={cn(
            'min-w-0 flex-1 text-sm',
            warn ? 'text-foreground max-sm:basis-full' : 'text-muted-foreground max-sm:hidden',
          )}
        >
          {line}
        </span>
        <Button
          type="button"
          className="font-semibold max-sm:min-h-11 max-sm:flex-1"
          disabled={!ready}
          onClick={onSend}
        >
          {button}
        </Button>
        {onSendBack ? (
          <Button
            type="button"
            variant="outline"
            className="max-sm:min-h-11 max-sm:flex-1"
            disabled={sending}
            onClick={onSendBack}
          >
            Send it back to your agent
          </Button>
        ) : null}
      </div>
    </div>
  );
}
