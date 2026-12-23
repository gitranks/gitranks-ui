'use client';

import { Bell, BellRing } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useEffect, useRef, useState } from 'react';

import { FollowDialog } from './follow-dialog';
import { ButtonHint } from '@/components/shared/button-hint';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { FollowPackage, FollowRow } from '@/lib/follow/follow.types';
import { fetchFollowState } from '@/lib/follow/follow-client';
import { FOLLOW_CARD_TEXT, FOLLOW_CARD_TITLE, FOLLOW_SLOT_LEAD } from '@/lib/follow/follow-copy';
import { followReturnOf } from '@/lib/follow/follow-return';
import { followsAll } from '@/lib/follow/follow-state';

export type FollowSlotProps = {
  /** The packages one press follows: one, or every package of a repository. */
  packages: FollowPackage[];
  /** "react-resize-detector", "@nebula/ui", or "nebula/ui packages". */
  label: string;
  placement: 'package-page' | 'used-by' | 'used-by-empty';
};

/** The event a slot sends when its dialog changes what the viewer follows, for the page's other slots. */
const FOLLOWS_CHANGE = 'gitranks:follows-change';
type FollowsChange = { names: string; follows: FollowRow[] };

/**
 * Following packages: on a package's page, in its left column above Refresh, what it brings in its tooltip
 * (`package-page`); at the end of a repository's Used by tab (`used-by`); and beside "Package page" in that tab's empty
 * state, or in a package's empty Used by (`used-by-empty`). For a signed-in viewer it asks once per page load whether
 * they follow the packages already ("Following"); a visitor has nothing to ask. The button opens the dialog; so does a
 * return from the Email row's sign-in (`?follow=email:<label>`), once signed in. A page with two slots for the same
 * packages keeps them in step: a change in one dialog reaches the other.
 */
export function FollowSlot({ packages, label, placement }: Readonly<FollowSlotProps>) {
  const { data: session, status } = useSession();
  const login = (session && !session.error ? session.user?.githubLogin : undefined) || undefined;
  const [follows, setFollows] = useState<FollowRow[]>([]);
  // Whether the viewer's follows were asked for this login and these packages (answered or not).
  const [followsRead, setFollowsRead] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  // Back from the Email row's sign-in, waiting for the follows before the dialog opens.
  const [returning, setReturning] = useState(false);
  const names = packages.map(({ registry, name }) => `${registry}:${name}`).join('\n');
  // Set once a dialog changed the follows: a read answered after that is older, and is dropped.
  const changed = useRef(false);

  // A dialog of this slot, or of another for the same packages, changed them.
  useEffect(() => {
    const onChange = (event: Event) => {
      const { detail } = event as CustomEvent<FollowsChange>;
      if (detail.names !== names) return;
      changed.current = true;
      setFollows(detail.follows);
    };
    window.addEventListener(FOLLOWS_CHANGE, onChange);
    return () => window.removeEventListener(FOLLOWS_CHANGE, onChange);
  }, [names]);

  // Heard by this slot too, while it still shows these packages: an answer that comes after it moved on to others
  // changes nothing here.
  const changeFollows = (next: FollowRow[]) => {
    window.dispatchEvent(new CustomEvent<FollowsChange>(FOLLOWS_CHANGE, { detail: { names, follows: next } }));
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: `names` stands for `packages`, a new array each render.
  useEffect(() => {
    setFollows([]);
    setFollowsRead(false);
    changed.current = false;
    if (!login) return;
    let live = true;
    fetchFollowState(packages).then((answer) => {
      if (!live) return;
      if (answer.ok && !changed.current) setFollows(answer.data);
      setFollowsRead(true);
    });
    return () => {
      live = false;
    };
  }, [login, names]);

  // Back from the Email row's sign-in: the mark leaves the address, and the dialog opens again for a signed-in viewer
  // once their follows are in, so it starts from what they follow already. Waits for the session, so a viewer just
  // signed in is not taken for a visitor.
  useEffect(() => {
    if (status === 'loading') return;
    const { returned, cleaned } = followReturnOf(window.location.href, label);
    if (cleaned === null) return;
    window.history.replaceState(window.history.state, '', cleaned);
    if (returned && login) setReturning(true);
  }, [status, login, label]);

  useEffect(() => {
    if (!returning || !followsRead) return;
    setReturning(false);
    setDialogOpen(true);
  }, [returning, followsRead]);

  const following = !!login && followsAll(packages, follows);
  const Icon = following ? BellRing : Bell;
  const button = (variant: 'default' | 'outline', text: string, className?: string) => (
    <Button type="button" variant={variant} className={className} onClick={() => setDialogOpen(true)}>
      <Icon aria-hidden />
      {text}
    </Button>
  );

  const dialog = (
    <FollowDialog
      key={names}
      open={dialogOpen}
      onOpenChange={setDialogOpen}
      packages={packages}
      label={label}
      login={login}
      follows={follows}
      onFollowsChange={changeFollows}
    />
  );

  if (placement === 'package-page') {
    return (
      <div className="flex min-w-0 flex-col">
        <ButtonHint hint={FOLLOW_SLOT_LEAD}>
          {button(following ? 'outline' : 'default', following ? 'Following' : 'Follow', 'w-full')}
        </ButtonHint>
        {dialog}
      </div>
    );
  }

  const outlined = button('outline', `${following ? 'Following' : 'Follow'} ${label}`);
  if (placement === 'used-by-empty') {
    return (
      <>
        {outlined}
        {dialog}
      </>
    );
  }

  return (
    <Card className="w-full flex-row flex-wrap items-center justify-between gap-3 p-4 dark:shadow-none">
      <div className="flex flex-col gap-0.5">
        <span className="font-medium">{FOLLOW_CARD_TITLE}</span>
        <span className="text-sm text-muted-foreground">{FOLLOW_CARD_TEXT}</span>
      </div>
      {outlined}
      {dialog}
    </Card>
  );
}
