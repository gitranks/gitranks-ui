'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { type BuildTestProject, TestDoneEnd, TestFrame, TestNotice, TestPending } from './test-parts';
import { ResultView } from './test-result-view';
import { TestRun } from './test-run';
import { type Personal, Still } from './test-still';
import { hasSessionHint } from '@/lib/auth/session-hint';
import {
  type BuildTestResultShown,
  type BuildTestRunShown,
  type BuildTestShown,
  buildTestViewOf,
  RUN_EXPIRED_NOTE,
  testBuildOf,
} from '@/lib/build/test';
import { readBuildProjectMine, readBuildTest, startBuildTestRun } from '@/lib/build/test-live';
import { readBuildZone, zoneSent } from '@/lib/build/zone-live';
import type { BuildLanguage, BuildTestKind } from '@/types/generated/graphql';

/**
 * A build's test (the end test or the gold test) in the browser. The page is the person's own: once it is up, a person
 * with a session reads their test, and a visitor is asked to sign in. Reading writes nothing. A run in progress opens
 * on its next question; with no run and a start allowed, a run starts at once (there is no start page); a last result
 * shows as it is, so a reload after the tenth answer shows it again. When a run cannot start and there is no result,
 * the page says why and leads back to the project.
 */
export function BuildTestLive({
  project,
  kind,
  language,
}: {
  project: BuildTestProject;
  kind: BuildTestKind;
  language: BuildLanguage | null;
}) {
  const [personal, setPersonal] = useState<Personal>({ kind: 'pending' });
  const [starting, setStarting] = useState(false);
  const [startFailed, setStartFailed] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  /** The zone the person's days are counted in, once read: every date of the page is written in it. */
  const [zone, setZone] = useState<string | undefined>(undefined);
  const sittings = useRef(0);
  const { slug } = project;

  /** A run, read or started: its next question. */
  const runOf = useCallback((test: BuildTestShown, run: BuildTestRunShown): Personal => {
    sittings.current += 1;
    return { kind: 'run', test: { ...test, open: run }, run, sitting: sittings.current };
  }, []);

  const read = useCallback(
    async (retried = false): Promise<Personal> => {
      const [test, mine] = await Promise.all([readBuildTest(slug, kind, language), readBuildProjectMine(slug)]);
      // No test, and the person's side of the project read with no build in it: there is nothing to take yet.
      if (!test) return mine && !mine.builds.length ? { kind: 'no-build' } : { kind: 'failed' };
      const view = buildTestViewOf(test);
      const build = testBuildOf(mine, test);
      if (view.kind === 'question') return runOf(test, view.run);
      if (view.kind === 'result') {
        sittings.current += 1;
        return { kind: 'result', test, result: view.result, build, sitting: sittings.current };
      }
      if (view.kind === 'closed') return { kind: 'closed', test, build };
      // No run and no result, and a run can start: it starts now, on question 1.
      const started = await startBuildTestRun(slug, kind, language);
      if (started.ok) return runOf(test, started.data);
      // The test changed since it was read (another window): what stands is read once more.
      if (started.error === 'CONFLICT' && !retried) return read(true);
      // The session ended: the way back in, which returns to the test.
      if (started.error === 'SIGNED_OUT') return { kind: 'visitor' };
      return { kind: 'start-failed' };
    },
    [slug, kind, language, runOf],
  );

  const load = useCallback(async () => {
    setPersonal({ kind: 'pending' });
    setStartFailed(false);
    setNotice(null);
    setPersonal(await read());
  }, [read]);

  /**
   * An answer refused: given already (another window), or a run that ended or ran out. What stands is read again; when
   * the run is not the one on the page any more, one line says it ran out.
   */
  const refused = useCallback(
    async (run: string) => {
      setPersonal({ kind: 'pending' });
      setStartFailed(false);
      const next = await read();
      const moved =
        (next.kind === 'run' && next.run.run !== run) ||
        (next.kind === 'result' && next.result.run !== run) ||
        next.kind === 'closed';
      setNotice(moved ? RUN_EXPIRED_NOTE : null);
      setPersonal(next);
    },
    [read],
  );

  const signedOut = useCallback(() => {
    setNotice(null);
    setPersonal({ kind: 'visitor' });
  }, []);

  useEffect(() => {
    if (!hasSessionHint(document.cookie)) {
      setPersonal({ kind: 'visitor' });
      return;
    }
    let live = true;
    // A zone being saved first: the test's days and the zone are read in it.
    zoneSent()
      .then(() => Promise.all([read(), readBuildZone()]))
      .then(([next, zoneRead]) => {
        if (!live) return;
        setZone(zoneRead);
        setPersonal(next);
      });
    return () => {
      live = false;
    };
  }, [read]);

  /**
   * The tenth answer brought the result: it shows in place at once. Until the test and the build are read again (a
   * pass changes the build; the test says when the next try opens), a failed end test can be taken again at once and
   * a gold test waits, as the rules have it.
   */
  const showResult = useCallback(
    async (test: BuildTestShown, result: BuildTestResultShown) => {
      sittings.current += 1;
      const sitting = sittings.current;
      setNotice(null);
      const ended: BuildTestShown = {
        ...test,
        open: null,
        last: result,
        canStart: test.kind === 'end',
        nextTryAt: null,
      };
      setPersonal({ kind: 'result', test: ended, result, build: null, sitting });
      const [fresh, mine] = await Promise.all([readBuildTest(slug, kind, language), readBuildProjectMine(slug)]);
      const build = testBuildOf(mine, test);
      const read = fresh?.last?.run === result.run ? fresh : ended;
      setPersonal((now) => (now.kind === 'result' && now.sitting === sitting ? { ...now, test: read, build } : now));
    },
    [slug, kind, language],
  );

  /** "Take the test again": a new run, whose first question takes the result's place. */
  const again = useCallback(
    async (test: BuildTestShown) => {
      setStarting(true);
      setStartFailed(false);
      setNotice(null);
      const started = await startBuildTestRun(slug, kind, language);
      setStarting(false);
      if (started.ok) return setPersonal(runOf(test, started.data));
      if (started.error === 'CONFLICT') return load();
      if (started.error === 'SIGNED_OUT') return signedOut();
      setStartFailed(true);
    },
    [slug, kind, language, runOf, load, signedOut],
  );

  // The browser's zone was saved before the first read (`zoneSent`), so no note sends it again.

  if (personal.kind === 'run') {
    return (
      <TestRun
        key={personal.sitting}
        project={project}
        test={personal.test}
        run={personal.run}
        notice={notice}
        onResult={(result) => showResult(personal.test, result)}
        onReload={load}
        onRefused={refused}
        onSignedOut={signedOut}
      />
    );
  }
  if (personal.kind === 'result') {
    return (
      <TestFrame project={project} kind={kind} layout="page" end={<TestDoneEnd count={personal.result.items.length} />}>
        {notice ? <TestNotice text={notice} /> : null}
        <ResultView
          key={personal.sitting}
          project={project}
          test={personal.test}
          result={personal.result}
          build={personal.build}
          zone={zone}
          starting={starting}
          startFailed={startFailed}
          onAgain={() => again(personal.test)}
        />
      </TestFrame>
    );
  }
  if (personal.kind === 'pending') {
    return (
      <TestFrame project={project} kind={kind} layout="question">
        <TestPending />
      </TestFrame>
    );
  }
  return (
    <TestFrame project={project} kind={kind} layout="page">
      <Still personal={personal} project={project} kind={kind} language={language} zone={zone} onReload={load} />
    </TestFrame>
  );
}
