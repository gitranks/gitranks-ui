'use client';

import { Download, Share } from 'lucide-react';
import { type ReactNode, useEffect, useId, useState } from 'react';

import { Button } from '@/components/ui/button';
import { DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { SegmentedRadios } from '@/components/workspace/settings/radio-pills';
import { CopyButton } from '@/components/workspace/ui/copy-button';
import type { ShareCardOption } from '@/lib/profile-share/share-card';
import type { ShareCardTheme, ShareCardVariant } from '@/lib/profile-share/share-card.types';

/*
 * The Share dialog's content: the picture a posted link shows, what it leads with, light or dark, and the link. Its
 * own part, so the design catalogue draws it open on its boards; the dialog around it keeps the choice.
 */

/** How many leads show before "Show more"; a list one longer shows whole, as the button would take its row. */
const FIRST_LEADS = 4;

const THEMES: { value: ShareCardTheme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

/** The line under the title, before the link is copied and after. */
const SHARE_LINE = 'Paste the link in your post. It shows this picture.';
const SHARE_COPIED_LINE = 'The link is copied. Paste it in a post or a message.';

export type SharePanelProps = {
  /** Signed in on their own profile: the title says "your". */
  own?: boolean;
  /** The picture as it is shared. */
  picture: ReactNode;
  /** The leads to choose from, the automatic one first. */
  options: ShareCardOption[];
  lead: ShareCardVariant;
  onLead?: (lead: ShareCardVariant) => void;
  theme: ShareCardTheme;
  onTheme?: (theme: ShareCardTheme) => void;
  /** The link that shows this picture. */
  url: string;
  /** Where the picture is saved from, and the file's name. */
  download: { href: string; name: string };
  copied?: boolean;
  onCopy?: () => void;
  onDownload?: () => void;
  /** Opens the system's share sheet; left out where the browser cannot share a picture. */
  onShare?: () => void;
  /** Every lead is listed from the start, for a board. */
  expanded?: boolean;
  /** Inside the dialog its title and line are the dialog's own, for screen readers; on a board they are plain text. */
  dialog?: boolean;
};

export function SharePanel({
  own = false,
  picture,
  options,
  lead,
  onLead,
  theme,
  onTheme,
  url,
  download,
  copied = false,
  onCopy,
  onDownload,
  onShare,
  expanded = false,
  dialog = false,
}: SharePanelProps) {
  const id = useId();
  const [all, setAll] = useState(expanded);
  // Pressed, "Show more" leaves the page; the focus goes to the first lead it showed, not to the dialog itself.
  const [shownMore, setShownMore] = useState(false);
  useEffect(() => {
    if (shownMore) document.getElementById(`${id}-${FIRST_LEADS}`)?.focus();
  }, [shownMore, id]);
  const Title = dialog ? DialogTitle : 'h2';
  const Line = dialog ? DialogDescription : 'p';
  const shown = all || options.length <= FIRST_LEADS + 1 ? options : options.slice(0, FIRST_LEADS);
  const hidden = options.length - shown.length;

  return (
    <div data-profile-share className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-1 pr-6">
        <Title className="m-0 text-lg leading-snug font-semibold">Share {own ? 'your' : 'this'} profile</Title>
        <Line className="m-0 text-sm text-muted-foreground" aria-live="polite">
          {copied ? SHARE_COPIED_LINE : SHARE_LINE}
        </Line>
      </div>

      <div className="flex flex-col gap-2">
        <div className="aspect-[1200/630] w-full overflow-hidden rounded-lg border bg-muted">{picture}</div>
        <div className="flex items-center justify-between gap-3">
          <SegmentedRadios legend="Colors" options={THEMES} value={theme} onChange={(value) => onTheme?.(value)} />
          <a
            href={download.href}
            download={download.name}
            onClick={onDownload}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-link underline-offset-4 hover:underline max-sm:min-h-11"
          >
            <Download className="size-4" aria-hidden="true" />
            Download image
          </a>
        </div>
      </div>

      {options.length > 1 && (
        <div className="flex flex-col gap-1">
          <span id={`${id}-lead`} className="text-sm font-semibold">
            Lead with
          </span>
          <RadioGroup
            aria-labelledby={`${id}-lead`}
            value={lead}
            onValueChange={(value) => onLead?.(value as ShareCardVariant)}
            className="gap-0"
          >
            {shown.map((option, at) => (
              <label
                key={option.variant}
                htmlFor={`${id}-${at}`}
                className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm max-sm:min-h-11"
              >
                <RadioGroupItem id={`${id}-${at}`} value={option.variant} />
                <span className="min-w-0">{option.label}</span>
                {at === 0 && <span className="shrink-0 text-xs text-muted-foreground">Strongest</span>}
              </label>
            ))}
          </RadioGroup>
          {hidden > 0 && (
            <button
              type="button"
              onClick={() => {
                setAll(true);
                setShownMore(true);
              }}
              className="min-h-9 w-fit cursor-pointer text-sm font-medium text-link underline-offset-4 hover:underline max-sm:min-h-11"
            >
              Show {hidden} more
            </button>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t pt-4">
        <input
          readOnly
          value={url}
          aria-label="The link to the profile"
          onFocus={(event) => event.currentTarget.select()}
          className="h-10 min-w-0 flex-1 rounded-md border bg-background px-3 font-mono text-xs text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 max-sm:h-11 max-sm:basis-full"
        />
        <CopyButton text={url} label="Copy link" variant="default" onCopy={onCopy} className="max-sm:flex-1" />
        {onShare && (
          <Button type="button" variant="outline" onClick={onShare} className="min-h-11 max-sm:flex-1 sm:min-h-10">
            <Share aria-hidden="true" />
            Share…
          </Button>
        )}
      </div>
    </div>
  );
}
