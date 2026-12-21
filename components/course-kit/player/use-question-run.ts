'use client';

import { useEffect, useRef } from 'react';

import { usePlayer } from './use-player';
import type { PlayerResult } from '@/lib/course-kit/player';

/**
 * A run of `count` questions asked one after another with no verdict (a course's check, a build's test), of which the
 * first `answered` were answered before the page opened: the player, the place of the question asked now, and the ref
 * of its card.
 */
export function useQuestionRun(count: number, answered: number) {
  const player = usePlayer(count, {
    at: answered,
    results: Array.from({ length: answered }, (): PlayerResult => 'answered'),
  });
  const cardRef = useRef<HTMLElement>(null);
  const first = useRef(true);
  const at = player.run.at;

  // Each new question takes the focus, so a screen reader starts at its card; the first one is where the page opened.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the question changes.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    cardRef.current?.focus();
  }, [at]);

  return { player, at, cardRef };
}
