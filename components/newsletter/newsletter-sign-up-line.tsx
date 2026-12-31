'use client';

import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';

import { NewsletterConsent } from './newsletter-consent';
import { SubscribeAnswer } from './subscribe-answer';
import { useSubscribe } from './use-subscribe';
import { Button } from '@/components/ui/button';
import { newsletterAudience } from '@/lib/env.public';
import { hasAnswered, keepAnswered } from '@/lib/newsletter/newsletter-asked';
import { readNewsletterView } from '@/lib/newsletter/newsletter-client';

/** The page the question was first asked on: it is asked on no other, though each page draws its own header. */
let askedOn: string | null = null;

/**
 * Under the header of the first signed-in page after a first sign-in: whether to send the weekly email. Either button
 * ends it for good in this browser. Nothing without a verified address, or while the list takes nobody.
 */
export function NewsletterSignUpLine() {
  const { data: session } = useSession();
  // Drawn in the browser alone, once the session is read, so no page's HTML ever holds it or waits for the path.
  return newsletterAudience() !== 'off' && session?.newHere ? <Question /> : null;
}

function Question() {
  const pathname = usePathname();
  const [asked, setAsked] = useState<{ address: string; on: string } | null>(null);
  const [closed, setClosed] = useState(false);
  const { answer, pending, subscribe } = useSubscribe('signup_line');

  useEffect(() => {
    askedOn ??= pathname;
    if (askedOn !== pathname || hasAnswered()) return;
    let live = true;
    void readNewsletterView().then((view) => {
      if (live && view?.state === 'none' && view.address) setAsked({ address: view.address, on: pathname });
    });
    return () => {
      live = false;
    };
  }, [pathname]);

  if (closed || asked?.on !== pathname) return null;

  const press = () => {
    keepAnswered();
    void subscribe();
  };
  const decline = () => {
    keepAnswered();
    setClosed(true);
  };

  return (
    <section aria-label="Weekly email" className="mx-auto flex w-full max-w-7xl flex-col gap-2 border-y px-4 py-3">
      {answer === 'subscribed' ? (
        <SubscribeAnswer answer={answer} />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="text-sm">Get the week&apos;s findings by email, at {asked.address}.</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-disabled={pending || undefined}
              className="max-sm:min-h-11"
              onClick={press}
            >
              Subscribe
            </Button>
            <Button type="button" variant="ghost" size="sm" className="max-sm:min-h-11" onClick={decline}>
              No thanks
            </Button>
          </div>
          <SubscribeAnswer answer={answer} />
          <NewsletterConsent />
        </>
      )}
    </section>
  );
}
