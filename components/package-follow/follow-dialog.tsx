'use client';

import { signIn } from 'next-auth/react';

import type { FollowDialogProps } from './follow-dialog.types';
import { FollowDialogBody } from './follow-dialog-body';
import { useFollowDialog } from './use-follow-dialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { IDENTITY_PROVIDER } from '@/lib/auth/auth-providers';
import { FOLLOW_DIALOG_LEAD } from '@/lib/follow/follow-copy';
import { followReturnPathOf } from '@/lib/follow/follow-return';

/**
 * The GitHub sign-in, back to this page with this slot's dialog open again (`followReturnPathOf`). Signed in already,
 * it reads the account's verified email again.
 */
function signInForEmail(label: string) {
  return signIn(IDENTITY_PROVIDER, { redirectTo: followReturnPathOf(window.location.href, label) });
}

/**
 * The Follow dialog: what to send (three switches), where (a row per channel open to this viewer), and Follow. Email
 * goes only to a signed-in viewer's GitHub-verified address: a visitor's Connect opens the Email row in place with why
 * and the GitHub sign-in, which brings them back here with the dialog open. Chats work signed out too; a signed-in
 * viewer's account's chats follow at once, and the channels they already follow on show "Following" with Unfollow.
 * After the press it says what became of each channel: followed, a chat to open, or why not.
 */
export function FollowDialog(props: Readonly<FollowDialogProps>) {
  const { open, onOpenChange, label } = props;
  const form = useFollowDialog(props);
  const { outcome } = form;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 sm:max-w-[520px]">
        <DialogHeader className="text-left">
          <DialogTitle className="text-xl [overflow-wrap:anywhere]">
            {outcome ? outcome.title : `Follow ${label}`}
          </DialogTitle>
          <DialogDescription>{outcome ? label : FOLLOW_DIALOG_LEAD}</DialogDescription>
        </DialogHeader>
        <FollowDialogBody {...form} close={() => onOpenChange(false)} onSignIn={() => signInForEmail(label)} />
      </DialogContent>
    </Dialog>
  );
}
