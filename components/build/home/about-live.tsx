'use client';

import { useEffect, useState } from 'react';

import { HomeLanding } from './home-landing';
import { hasSessionHint } from '@/lib/auth/session-hint';
import type { BuildStart } from '@/lib/build/build-mine';
import type { BuildProjectCardFieldsFragment } from '@/lib/build/graphql/projects.generated';
import { readKeyOrNull } from '@/lib/build/home-read';
import { buildStartMinePath } from '@/lib/build/paths';

/**
 * "How Build works" as it lives in the browser: the landing for everyone, whose main button turns in place into "Pick
 * a project" once the person's agent is known to have connected, as on Home. A visitor asks for nothing.
 */
export function AboutLive({ projects }: { projects: readonly BuildProjectCardFieldsFragment[] }) {
  const [agentConnected, setAgentConnected] = useState(false);

  useEffect(() => {
    if (!hasSessionHint(document.cookie)) return;
    let live = true;
    void readKeyOrNull<BuildStart>(buildStartMinePath(), 'start').then((start) => {
      if (live && start?.agentConnected === true) setAgentConnected(true);
    });
    return () => {
      live = false;
    };
  }, []);

  return <HomeLanding projects={projects} agentConnected={agentConnected} about />;
}
