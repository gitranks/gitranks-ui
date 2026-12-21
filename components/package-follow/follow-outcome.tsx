'use client';

import { CHANNEL_ICONS } from './channel-icons';
import { Button } from '@/components/ui/button';
import type { FollowOutcomeView } from '@/lib/follow/follow-copy';

/** What a press became: one line per channel, a chat's link to open, and Close (or Back, after a refusal). */
export function OutcomeBody({
  outcome,
  onBack,
  onClose,
  backable,
}: {
  outcome: FollowOutcomeView;
  onBack: () => void;
  onClose: () => void;
  backable: boolean;
}) {
  return (
    <>
      <ul className="flex flex-col gap-3">
        {outcome.notes.map((note) => (
          <li key={`${note.channel}-${note.text}`} className="flex flex-col gap-2 rounded-md border p-3 text-sm">
            <span className="flex items-start gap-3">
              {note.channel && <span className="mt-0.5 text-muted-foreground">{CHANNEL_ICONS[note.channel]}</span>}
              <span className={note.tone === 'problem' ? 'text-destructive' : undefined}>{note.text}</span>
            </span>
            {note.link && (
              <Button asChild variant="outline" size="sm" className="self-start">
                <a href={note.link.href} target="_blank" rel="noopener noreferrer">
                  {note.link.label}
                </a>
              </Button>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-end gap-2">
        {backable && (
          <Button type="button" variant="ghost" onClick={onBack}>
            Back
          </Button>
        )}
        <Button type="button" onClick={onClose}>
          Close
        </Button>
      </div>
    </>
  );
}
