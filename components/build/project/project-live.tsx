'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';

import { ProjectView } from './project-view';
import { hasSessionHint } from '@/lib/auth/session-hint';
import type { BuildProjectMine } from '@/lib/build/build-mine';
import type { BuildProjectPageFieldsFragment } from '@/lib/build/graphql/projects.generated';
import type { BuildTestFieldsFragment } from '@/lib/build/graphql/test.generated';
import { HOME_READ_WAIT_MS } from '@/lib/build/home';
import { buildTestMinePath } from '@/lib/build/paths';
import type { ProjectSide } from '@/lib/build/project';
import type { ProjectCourseRow } from '@/lib/build/project-courses';
import { readProjectMine } from '@/lib/build/project-read';
import { readBuildZone, zoneSent } from '@/lib/build/zone-live';

/**
 * The test that waits for the build the page is about, read only when one waits (the end test with the test left, the
 * gold test once open), so the box can say a run in progress or a failed test's score. None on any failure: the box
 * then offers the test as for a first try.
 */
async function readProjectTest(slug: string, mine: BuildProjectMine): Promise<BuildTestFieldsFragment | null> {
  const build = mine.builds[0];
  const kind =
    build?.state.kind === 'test_left'
      ? 'end'
      : build?.state.kind === 'built' && build.state.gold.kind === 'open'
        ? 'gold'
        : null;
  if (!build || !kind) return null;
  try {
    const language = mine.builds.length > 1 ? build.language : null;
    const res = await fetch(buildTestMinePath(slug, kind, language, { plain: true }), { cache: 'no-store' });
    if (!res.ok) return null;
    const { test } = (await res.json()) as { test?: BuildTestFieldsFragment | null };
    return test && test.kind === kind ? test : null;
  } catch {
    return null;
  }
}

/**
 * A project's page as it lives in the browser. The page is the same for everyone; once it is up, a person with a
 * session reads their side of the project (and, with the test left, that test), which fills the box and the steps'
 * marks in place, and a visitor asks for nothing. The page comes drawn for a visitor; while a browser with a session
 * reads, what may change stays hidden in its place, and shows by itself after the read's time limit.
 */
export function ProjectLive({
  project,
  courses,
}: {
  project: BuildProjectPageFieldsFragment;
  /** The Learn courses that help, with their lines and lessons. */
  courses?: readonly ProjectCourseRow[];
}) {
  // A built project's Share and Put it on GitHub name the person's login.
  const login = useSession().data?.user?.githubLogin ?? null;
  const [side, setSide] = useState<ProjectSide>({ kind: 'pending' });
  const [reading, setReading] = useState(true);
  const { slug } = project;

  useEffect(() => {
    if (!hasSessionHint(document.cookie)) {
      setSide({ kind: 'visitor' });
      setReading(false);
      return;
    }
    let live = true;
    setSide({ kind: 'pending' });
    setReading(true);
    const late = setTimeout(() => setReading(false), HOME_READ_WAIT_MS);
    void (async () => {
      // A zone being saved first: the box's days and the zone are read in it.
      await zoneSent();
      const [mine, zone] = await Promise.all([readProjectMine(slug), readBuildZone()]);
      const test = mine ? await readProjectTest(slug, mine) : null;
      if (!live) return;
      clearTimeout(late);
      setSide(mine ? { kind: 'person', mine, test, zone } : { kind: 'session' });
      setReading(false);
    })();
    return () => {
      live = false;
      clearTimeout(late);
    };
  }, [slug]);

  // The browser's zone was saved before the reads (`zoneSent`), so no note sends it again.
  return <ProjectView project={project} side={side} reading={reading} courses={courses} login={login} />;
}
