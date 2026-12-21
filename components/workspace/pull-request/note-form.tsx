'use client';

import { useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

/**
 * A short form in a dialog over the page: a note to the agent, or the pull request's new title. Opened over the page, so
 * nothing under the box moves; its call's error shows in it. Closing it gives the focus back to the box.
 */
export function NoteForm({
  title,
  lead,
  label,
  submit,
  max,
  line = false,
  optional = false,
  pending,
  error,
  onSubmit,
  onCancel,
}: {
  title: string;
  lead: string;
  label: string;
  submit: string;
  max: number;
  /** One line (a title) rather than a note. */
  line?: boolean;
  /** The form goes without any words too (a note the agent may do without). */
  optional?: boolean;
  pending: boolean;
  /** The last call's error, said in the form. */
  error?: string | null;
  onSubmit: (text: string) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState('');
  const field = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) onCancel();
      }}
    >
      <DialogContent
        className="sm:max-w-lg"
        // No close button while a call runs, and a click outside never drops what was typed.
        showCloseButton={!pending}
        onInteractOutside={(event) => {
          if (pending || text.trim()) event.preventDefault();
        }}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          field.current?.focus();
        }}
        // The page gives the focus back to the box itself.
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <form
          className="flex flex-col gap-2.5"
          data-note-form=""
          onSubmit={(event) => {
            event.preventDefault();
            if (optional || text.trim()) onSubmit(text.trim());
          }}
        >
          <DialogTitle className="m-0 text-base font-semibold">{title}</DialogTitle>
          <DialogDescription className="m-0 text-sm text-muted-foreground">{lead}</DialogDescription>
          {line ? (
            <Input
              ref={field}
              value={text}
              maxLength={max}
              aria-label={label}
              onChange={(event) => setText(event.target.value)}
            />
          ) : (
            <Textarea
              ref={field}
              value={text}
              maxLength={max}
              rows={4}
              aria-label={label}
              className="field-sizing-fixed rounded-lg text-sm"
              onChange={(event) => setText(event.target.value)}
            />
          )}
          {error ? (
            <p role="alert" className="m-0 text-sm text-destructive" data-pr-error="">
              {error}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <Button
              type="submit"
              className="h-10 px-5 font-semibold max-sm:min-h-11"
              disabled={pending || (!optional && !text.trim())}
            >
              {submit}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10 px-4 max-sm:min-h-11"
              disabled={pending}
              onClick={onCancel}
            >
              Keep it as it is
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
