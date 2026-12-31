'use client';

import { useEffect, useMemo, useState } from 'react';

import { HomeView } from './home-view';
import { hasSessionHint } from '@/lib/auth/session-hint';
import type { BuildProjectCardFieldsFragment } from '@/lib/build/graphql/projects.generated';
import { type BuildHomeSide, HOME_READ_WAIT_MS, homeViewOf } from '@/lib/build/home';
import { readHomeSide } from '@/lib/build/home-read';

/**
 * Build's home as it lives in the browser. The page is the same for everyone and comes drawn as the landing; once it
 * is up, a browser with a session reads the person's side, and the page becomes their home when they have a build,
 * or the landing with "Pick a project" when an agent of theirs connected. While it reads, a browser with a session
 * keeps the page hidden in its place, so a builder never sees the landing first; a visitor asks for nothing.
 */
export function HomeLive({ projects }: { projects: readonly BuildProjectCardFieldsFragment[] }) {
  const [side, setSide] = useState<BuildHomeSide | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const [reading, setReading] = useState(true);

  useEffect(() => {
    if (!hasSessionHint(document.cookie)) {
      setReading(false);
      return;
    }
    let live = true;
    const late = setTimeout(() => setReading(false), HOME_READ_WAIT_MS);
    void readHomeSide().then((read) => {
      if (!live) return;
      clearTimeout(late);
      setSide(read);
      setNow(new Date());
      setReading(false);
    });
    return () => {
      live = false;
      clearTimeout(late);
    };
  }, []);

  const view = useMemo(() => homeViewOf(side, projects), [side, projects]);
  // The browser's zone was saved before the reads (`zoneSent`), so no note sends it again.
  return (
    <HomeView
      view={view}
      projects={projects}
      connected={side?.agentConnected ?? true}
      now={now}
      zone={side?.zone}
      reading={reading}
    />
  );
}
