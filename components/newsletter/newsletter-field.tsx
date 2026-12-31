'use client';

import { type FormEvent, useId, useState } from 'react';

import { NewsletterConsent } from './newsletter-consent';
import { SubscribeAnswer } from './subscribe-answer';
import { useSubscribe } from './use-subscribe';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { NewsletterSource } from '@/lib/newsletter/newsletter.types';

/** A typed address: for a visitor, and for a signed-in person whose account has no verified email. */
export function NewsletterField({ source }: { source: NewsletterSource }) {
  const id = useId();
  const [email, setEmail] = useState('');
  const { answer, pending, subscribe } = useSubscribe(source);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void subscribe(email);
  };

  return (
    <form onSubmit={submit} className="flex w-full flex-col items-start gap-2">
      <Label htmlFor={id}>Email address</Label>
      <div className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
        <Input
          id={id}
          type="email"
          name="email"
          autoComplete="email"
          required
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-describedby={`${id}-consent`}
          aria-invalid={answer === 'invalid' || undefined}
          className="max-sm:h-11"
        />
        <Button type="submit" aria-disabled={pending || undefined} className="max-sm:min-h-11">
          Subscribe
        </Button>
      </div>
      <SubscribeAnswer answer={answer} />
      <NewsletterConsent id={`${id}-consent`} />
    </form>
  );
}
