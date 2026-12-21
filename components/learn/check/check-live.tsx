'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { CheckFrame, type CheckMode, CheckResultEnd } from './check-parts';
import { CheckRun } from './check-run';
import { CheckSheet } from './check-sheet';
import { CheckStill, type Personal } from './check-still';
import { hasSessionHint } from '@/lib/auth/session-hint';
import { keptKnownOf, knownGroupsOfCourse, knownGroupsOfResult } from '@/lib/learn/check';
import { readCheckSide, readKnownSide } from '@/lib/learn/check-live';
import type { LearnCheckFieldsFragment, LearnCheckGroupFieldsFragment } from '@/lib/learn/graphql/check.generated';
import type { LearnCourseFieldsFragment } from '@/lib/learn/graphql/course.generated';
import { MainLanguageContext } from '@/lib/learn/use-example-language';
import { useLearnSetupGuess } from '@/lib/learn/use-setup-guess';

/**
 * A course's check in the browser, or with `mode` "known", "What you know". The page is the person's own:
 * once it is up, a person with a session reads their run (or their marks), and a visitor is asked to sign in. The run
 * asks each group's question once with no right or wrong, then the result proposes what they know; nothing is marked
 * until they save it. A course that offers no check, or stops offering it during the run, says so.
 */
export function CheckLive({ course, mode }: { course: LearnCourseFieldsFragment; mode: CheckMode }) {
  useLearnSetupGuess();
  const offered = mode === 'known' || course.checkOffered;
  const [personal, setPersonal] = useState<Personal>({ kind: offered ? 'pending' : 'missing' });
  const [result, setResult] = useState<readonly LearnCheckGroupFieldsFragment[] | null>(null);
  const sittings = useRef(0);
  const { slug } = course;
  const link = useMemo(() => ({ slug: course.slug, title: course.name }), [course.slug, course.name]);

  /**
   * The check's result as a sheet, with the person's marks on the lessons it does not show (paused ones), which its
   * save sends as they are. Without those marks nothing is drawn: a save would remove them.
   */
  const resultSheetOf = useCallback(
    async (check: string, groups: LearnCheckGroupFieldsFragment[], sitting: number): Promise<Personal> => {
      const mine = await readKnownSide(slug);
      if (!mine) return { kind: 'failed' };
      const sheet = knownGroupsOfResult(groups);
      setResult(groups);
      return { kind: 'sheet', groups: sheet, kept: keptKnownOf(course, mine, sheet), check, sitting };
    },
    [slug, course],
  );

  const read = useCallback(async (): Promise<Personal> => {
    sittings.current += 1;
    const sitting = sittings.current;
    if (mode === 'known') {
      const mine = await readKnownSide(slug);
      if (!mine) return { kind: 'failed' };
      const groups = knownGroupsOfCourse(course, mine);
      return { kind: 'sheet', groups, kept: keptKnownOf(course, mine, groups), check: null, sitting };
    }
    const side = await readCheckSide(slug);
    if (!side) return { kind: 'failed' };
    if (side.missing || !side.check) return { kind: 'missing' };
    if (side.check.result) return resultSheetOf(side.check.id, side.check.result, sitting);
    return { kind: 'run', check: side.check, sitting, mainLanguage: side.mainLanguage };
  }, [mode, slug, course, resultSheetOf]);

  const load = useCallback(async () => {
    setPersonal({ kind: 'pending' });
    setPersonal(await read());
  }, [read]);

  useEffect(() => {
    // A check not offered asks nothing: the page says so to everyone.
    if (!offered) return;
    if (!hasSessionHint(document.cookie)) {
      setPersonal({ kind: 'visitor' });
      return;
    }
    let live = true;
    read().then((next) => {
      if (live) setPersonal(next);
    });
    return () => {
      live = false;
    };
  }, [read, offered]);

  /** The course stopped offering its check during the run: the page says so, and leads back to the course. */
  const withdrawn = useCallback(() => setPersonal({ kind: 'missing' }), []);

  /** The run ended: its result, as "Stop and see the result" answers it, with the person's marks it does not show. */
  const showResult = useCallback(
    async (check: Pick<LearnCheckFieldsFragment, 'id' | 'result'>) => {
      if (!check.result) return;
      sittings.current += 1;
      setPersonal(await resultSheetOf(check.id, check.result, sittings.current));
    },
    [resultSheetOf],
  );

  if (personal.kind === 'run') {
    return (
      // Each question's code opens in the person's main language, when the course has it.
      <MainLanguageContext value={personal.mainLanguage}>
        <CheckRun
          key={personal.sitting}
          course={link}
          check={personal.check}
          onResult={showResult}
          onReload={load}
          onWithdrawn={withdrawn}
        />
      </MainLanguageContext>
    );
  }
  if (personal.kind === 'sheet') {
    return (
      <CheckFrame
        course={link}
        mode={mode}
        wide
        end={result && mode === 'check' ? <CheckResultEnd result={result} /> : undefined}
      >
        <CheckSheet
          key={personal.sitting}
          mode={mode}
          course={link}
          groups={personal.groups}
          kept={personal.kept}
          check={personal.check}
          onReload={load}
        />
      </CheckFrame>
    );
  }
  return (
    <CheckFrame course={link} mode={mode}>
      <CheckStill personal={personal} course={course} mode={mode} onReload={load} />
    </CheckFrame>
  );
}
