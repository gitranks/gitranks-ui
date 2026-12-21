'use client';

import { sendGAEvent } from '@next/third-parties/google';
import { Share } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';

import { SharePanel } from './share-panel';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { profileCardPath, profileSharePath } from '@/lib/profile-share/paths';
import type { ShareCardOption } from '@/lib/profile-share/share-card';
import type { ShareCardTheme, ShareCardVariant } from '@/lib/profile-share/share-card.types';
import { absoluteUrl } from '@/lib/seo/site';

/** The kind of a lead, for counting: never the language's name, nor whose profile it is. */
const kindOf = (variant: ShareCardVariant) => /^(?:country-lang|[a-z]+)/.exec(variant)?.[0] ?? variant;

/** The picture's file, as the share sheet takes it; null when it could not be fetched. */
async function fileOf(href: string, name: string): Promise<File | null> {
  try {
    const answer = await fetch(href);
    return answer.ok ? new File([await answer.blob()], name, { type: 'image/png' }) : null;
  } catch {
    return null;
  }
}

/** Whether this browser's share sheet takes a picture: mostly phones. */
function canSharePictures(): boolean {
  try {
    return !!navigator.canShare?.({ files: [new File([''], 'picture.png', { type: 'image/png' })] });
  } catch {
    return false;
  }
}

/** The Share button and its dialog. The choice lives here and in the link it makes; nothing is saved. */
export function ShareProfileButton({ login, options }: { login: string; options: ShareCardOption[] }) {
  const { data: session } = useSession();
  const automatic = options[0].variant;
  const [lead, setLead] = useState<ShareCardVariant>(automatic);
  const [theme, setTheme] = useState<ShareCardTheme>('light');
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  useEffect(() => setSheet(canSharePictures()), []);

  const asked = { lead: lead === automatic ? undefined : lead, theme };
  const picture = profileCardPath(login, asked);
  const url = absoluteUrl(profileSharePath(login, asked));
  const name = `${login}-gitranks.png`;
  const count = (event: string) =>
    sendGAEvent('event', event, { card_lead: kindOf(lead), card_automatic: lead === automatic, card_theme: theme });

  // Fetched ahead of the press: a browser opens its share sheet only right after one, not after a download. Until it is
  // there the sheet gets the link alone.
  useEffect(() => {
    setFile(null);
    if (!open || !sheet) return;
    let live = true;
    void fileOf(picture, name).then((found) => {
      if (live) setFile(found);
    });
    return () => {
      live = false;
    };
  }, [open, sheet, picture, name]);

  const share = async () => {
    try {
      await navigator.share(file ? { files: [file], url } : { url });
      count('share_sheet');
    } catch {
      // Closed without sharing.
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setCopied(false);
        if (next) count('share_dialog_open');
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="w-full">
          Share
          <Share className="size-4" aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl max-sm:p-4 sm:max-w-[560px]">
        <SharePanel
          dialog
          own={session?.user?.githubLogin?.toLowerCase() === login.toLowerCase()}
          // The picture is the PNG a post shows, as it is: no image optimizer in between.
          picture={
            <img src={picture} alt={`${login} on GitRanks`} width={1200} height={630} className="block size-full" />
          }
          options={options}
          lead={lead}
          onLead={(value) => {
            setLead(value);
            setCopied(false);
          }}
          theme={theme}
          onTheme={(value) => {
            setTheme(value);
            setCopied(false);
          }}
          url={url}
          download={{ href: picture, name }}
          copied={copied}
          onCopy={() => {
            setCopied(true);
            count('share_copy_link');
          }}
          onDownload={() => count('share_download')}
          onShare={sheet ? share : undefined}
        />
      </DialogContent>
    </Dialog>
  );
}
