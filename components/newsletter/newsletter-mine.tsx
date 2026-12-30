'use client';

import { useEffect, useState } from 'react';

import { NewsletterConsent } from './newsletter-consent';
import { NewsletterField } from './newsletter-field';
import { SubscribeAnswer } from './subscribe-answer';
import { useSubscribe } from './use-subscribe';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { NewsletterSource, NewsletterView } from '@/lib/newsletter/newsletter.types';
import { pressUnsubscribe, readNewsletterView } from '@/lib/newsletter/newsletter-client';
import { gettingLineOf, NEWSLETTER_LATER, pausedLineOf } from '@/lib/newsletter/newsletter-copy';

/**
 * The form for a signed-in person: whether they get the weekly email is read once, then one press at the account's
 * verified address. Nothing while the list is full, but for who is on it.
 */
export function NewsletterMine({ source, page }: { source: NewsletterSource; page: boolean }) {
  const [view, setView] = useState<NewsletterView | 'failed' | null>(null);

  useEffect(() => {
    let live = true;
    void readNewsletterView().then((read) => {
      if (live) setView(read ?? 'failed');
    });
    return () => {
      live = false;
    };
  }, []);

  if (!view) return <Skeleton className="h-24 w-full max-w-md" />;
  if (view === 'failed' || view.state === 'off') {
    return <p className="text-sm text-muted-foreground">{NEWSLETTER_LATER}</p>;
  }
  if (view.state === 'full') return null;
  if (view.state === 'subscribed') return <Getting address={view.address} page={page} />;
  if (!view.address) return <NewsletterField source={source} />;
  return <OnePress source={source} address={view.address} paused={view.state === 'paused'} />;
}

function OnePress({ source, address, paused }: { source: NewsletterSource; address: string; paused: boolean }) {
  const { answer, pending, subscribe } = useSubscribe(source);
  // The account's email is no longer one GitHub marks verified: a typed one gets a link to confirm.
  if (answer === 'no_email') return <NewsletterField source={source} />;
  if (answer === 'subscribed') return <SubscribeAnswer answer={answer} />;
  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="text-sm">{paused ? pausedLineOf(address) : `Send it to ${address}`}</p>
        <Button
          type="button"
          aria-disabled={pending || undefined}
          className="max-sm:min-h-11"
          onClick={() => void subscribe()}
        >
          Subscribe
        </Button>
      </div>
      <SubscribeAnswer answer={answer} />
      <NewsletterConsent />
    </div>
  );
}

/** For a subscriber: where it goes, and on the page itself the way out. */
function Getting({ address, page }: { address: string | null; page: boolean }) {
  const [left, setLeft] = useState<'yes' | 'failed' | null>(null);
  const [pending, setPending] = useState(false);

  const unsubscribe = async () => {
    if (pending) return;
    setPending(true);
    const state = await pressUnsubscribe();
    setPending(false);
    setLeft(state === 'unsubscribed' || state === 'none' ? 'yes' : 'failed');
  };

  if (left === 'yes') {
    return (
      <p role="status" className="text-sm">
        You are unsubscribed.
      </p>
    );
  }
  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="text-sm">{address ? gettingLineOf(address) : 'You get the weekly email.'}</p>
        {page ? (
          <Button
            type="button"
            variant="outline"
            aria-disabled={pending || undefined}
            className="max-sm:min-h-11"
            onClick={() => void unsubscribe()}
          >
            Unsubscribe
          </Button>
        ) : null}
      </div>
      <p role="status" className="text-sm text-destructive">
        {left === 'failed' ? NEWSLETTER_LATER : null}
      </p>
    </div>
  );
}
