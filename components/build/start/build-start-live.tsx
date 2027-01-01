'use client';

import { signIn } from 'next-auth/react';
import { useEffect, useRef, useState } from 'react';

import { type BuildStartProject, BuildStartScreen } from './build-start-screen';
import { AgentConnect } from '@/components/workspace/agent/agent-connect';
import { TimeZoneNote } from '@/components/workspace/shell/time-zone-note';
import { IDENTITY_PROVIDER } from '@/lib/auth/auth-providers';
import type { BuildStart } from '@/lib/build/build-mine';
import type { BuildProjectCardFieldsFragment } from '@/lib/build/graphql/projects.generated';
import { buildStartMinePath } from '@/lib/build/paths';
import {
  BUILD_AGENT_VARIANT,
  BUILD_ANOTHER_AGENT_VARIANT,
  buildStartStageOf,
  mergeBuildStart,
} from '@/lib/build/start';
import { AGENT_POLL_MS } from '@/lib/workspace/agent/agent-connect';
import { MCP_CLIENT_NAMES, type McpClient } from '@/lib/workspace/mcp/clients';

export type BuildStartLiveProps = {
  signedIn: boolean;
  /** The state the server read; null signed out, and when it could not be read. */
  start: BuildStart | null;
  /** The live project the address names (`?project=`); none when it names none. */
  project: BuildProjectCardFieldsFragment | null;
  /** Every live project, for the list to pick from. */
  projects: BuildProjectCardFieldsFragment[];
};

/**
 * The start flow with its state. While the page is shown and the build has not started, it reads the flow's state
 * again every few seconds (`/api/me/build/start`, as the connect steps ask whether the agent called), and moves on in
 * place: step 2 opens when the agent calls, and says the build has started when it has. Someone whose agent connected
 * before lands on step 2. A visitor signs in first and comes back to this very address.
 */
export function BuildStartLive({ signedIn, start: initial, project, projects }: BuildStartLiveProps) {
  const [start, setStart] = useState(initial);
  // The agent picked here: named once it calls.
  const [client, setClient] = useState<McpClient | null>(null);
  const [another, setAnother] = useState(false);
  const [picked, setPicked] = useState<BuildProjectCardFieldsFragment | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  // The last read answered nothing (signed out since, or a failure): the page says so, and keeps asking.
  const [lost, setLost] = useState(false);
  const projectHeading = useRef<HTMLHeadingElement>(null);

  const stage = buildStartStageOf({ signedIn, start });
  const shown = picked ?? project;
  const slug = shown?.slug ?? null;
  const started = stage === 'started';

  // The flow's state, read again while the page is shown, until the build has started.
  useEffect(() => {
    if (!signedIn || started) return;
    let stopped = false;
    let asking = false;
    const ask = async () => {
      if (stopped || asking || document.visibilityState !== 'visible') return;
      asking = true;
      try {
        const response = await fetch(buildStartMinePath(slug), { cache: 'no-store' });
        if (!response.ok) {
          if (!stopped) setLost(true);
          return;
        }
        const { start: read } = (await response.json()) as { start: BuildStart | null };
        if (stopped) return;
        setLost(!read);
        if (read) setStart((held) => mergeBuildStart(held, read));
      } catch {
        // Offline, or a deploy under way: the next read tries again.
      } finally {
        asking = false;
      }
    };
    const timer = setInterval(ask, AGENT_POLL_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [signedIn, started, slug]);

  // Step 2 takes the focus as it opens, and as it changes in place.
  const moved = useRef(stage);
  useEffect(() => {
    if (moved.current === stage) return;
    moved.current = stage;
    if (stage === 'project' || stage === 'started') projectHeading.current?.focus();
  }, [stage]);

  const view: BuildStartProject = shown
    ? { kind: 'say', project: shown, from: picked ? 'list' : 'address' }
    : { kind: 'pick', projects };

  const connect = (
    <AgentConnect
      embedded
      signIn
      // The steps ask nothing themselves (`onboarded`, no `openedAt`): what they ask is of Contribute's connections, and
      // an agent at work there is not connected to Build. This page's own read says when Build's agent called.
      onboarded
      tokens={[]}
      keyLink={false}
      variant={another ? BUILD_ANOTHER_AGENT_VARIANT : BUILD_AGENT_VARIANT}
      // Another agent is not the one that connected: step 1 keeps its name.
      onAdded={another ? undefined : setClient}
    />
  );

  return (
    <>
      {/* Once the flow is read for the person, the browser's zone is sent: saved before any build, so none of a
          builder's days is counted in the default zone. */}
      {start ? <TimeZoneNote /> : null}
      <BuildStartScreen
        stage={stage}
        connect={connect}
        agent={client ? MCP_CLIENT_NAMES[client] : null}
        another={another}
        onAnother={() => setAnother(!another)}
        project={view}
        onPick={(each) => {
          setPicked(each);
          projectHeading.current?.focus();
        }}
        onPickAnother={() => {
          setPicked(null);
          projectHeading.current?.focus();
        }}
        build={start?.build ?? null}
        signingIn={signingIn}
        onSignIn={() => {
          setSigningIn(true);
          const here = `${window.location.pathname}${window.location.search}`;
          signIn(IDENTITY_PROVIDER, { redirectTo: here }).catch(() => setSigningIn(false));
        }}
        projectHeadingRef={projectHeading}
        lost={lost}
      />
    </>
  );
}
