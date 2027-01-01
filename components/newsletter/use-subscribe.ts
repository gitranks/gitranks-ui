'use client';

import { useRef, useState } from 'react';

import type { NewsletterSource, SubscribeState } from '@/lib/newsletter/newsletter.types';
import { pressSubscribe } from '@/lib/newsletter/newsletter-client';

/** The last press's answer (`'failed'`: it reached nobody) and the press itself; a press while one runs is ignored. */
export function useSubscribe(source: NewsletterSource) {
  const [answer, setAnswer] = useState<SubscribeState | 'failed' | null>(null);
  const [pending, setPending] = useState(false);
  // Set at once, before the pending state renders, so a quick second press is ignored too.
  const running = useRef(false);

  const subscribe = async (email?: string) => {
    if (running.current) return;
    running.current = true;
    setPending(true);
    const state = await pressSubscribe(source, email);
    running.current = false;
    setPending(false);
    setAnswer(state ?? 'failed');
  };

  return { answer, pending, subscribe };
}
