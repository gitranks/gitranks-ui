'use client';

import { X } from 'lucide-react';
import { useLayoutEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { closeFollowPrompt, isFollowPromptClosed } from '@/lib/shell/follow-prompt-closed';
import { cn } from '@/lib/utils';

type FollowPromptLineProps = {
  line: string;
  url: string;
  className?: string;
};

/**
 * The prompt in the page's flow, never over it; the button is a plain link. The server draws it, so nothing moves once
 * the page is up. For a reader who closed it before, on this page or any other, it is hidden before the first paint: by
 * the mark on `<html>` as a page loads (`FOLLOW_PROMPT_CLOSED_SCRIPT`), by the effect when a link inside the site
 * opens the page.
 */
export function FollowPromptLine({ line, url, className }: Readonly<FollowPromptLineProps>) {
  const [shown, setShown] = useState(true);

  useLayoutEffect(() => setShown(!isFollowPromptClosed()), []);

  if (!shown) return null;
  return (
    <aside
      aria-label="Telegram channel"
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-4 [html[data-follow-prompt-closed]_&]:hidden',
        className,
      )}
    >
      <p className="m-0 min-w-48 flex-1 text-sm text-muted-foreground">{line}</p>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="sm" className="max-sm:min-h-11" asChild>
          <a href={url} target="_blank" rel="noopener noreferrer">
            Open in Telegram
          </a>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="max-sm:min-h-11 max-sm:min-w-11"
          aria-label="Close and do not show again"
          title="Close and do not show again"
          onClick={() => {
            closeFollowPrompt();
            setShown(false);
          }}
        >
          <X />
        </Button>
      </div>
    </aside>
  );
}
