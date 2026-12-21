'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { BuiltRow } from './mine-built-row';
import { ProgressRow, type RemoveStep } from './mine-progress-row';
import { BUTTON_CLASS, LIST_CLASS, Section } from './mine-row-parts';
import { SayLine } from './mine-say-line';
import { TestRow } from './mine-test-row';
import { Button } from '@/components/ui/button';
import { isEmptyMine, type MineView } from '@/lib/build/mine';
import { BUILD_PROJECTS_PATH, buildSkillsPath } from '@/lib/build/paths';

/*
 * My builds, as the approved designs draw it: one reading column of three lists, each shown only when it has
 * something. A row's text is on the left and its buttons on the right; on a phone the buttons drop under the text.
 */

/** What removing a build came to: gone, not done (the row says so), or the list must be read again. */
export type RemoveOutcome = 'removed' | 'failed' | 'reload';

const MINE_EMPTY_ID = 'build-mine-empty';
/** Where the focus goes once a build is removed and its row is gone: the first of these still on the page. */
const AFTER_REMOVE_IDS = ['build-mine-progress', 'build-mine-waiting', 'build-mine-built', MINE_EMPTY_ID];

/** Nothing started, and the address opened by hand: one way on, to the projects. */
export function MineEmpty() {
  return (
    <div className="flex flex-col gap-3" data-build-mine="empty">
      <h2 id={MINE_EMPTY_ID} tabIndex={-1} className="m-0 text-xl font-bold tracking-tight outline-none">
        You have no builds yet
      </h2>
      <p className="m-0 text-sm text-muted-foreground">
        Pick a project and say one sentence in your agent. Your build shows here from its first step.
      </p>
      <div>
        <Button asChild className={BUTTON_CLASS}>
          <Link href={BUILD_PROJECTS_PATH}>See the projects</Link>
        </Button>
      </div>
    </div>
  );
}

/**
 * The page once the person's builds are in. `asking` opens a row's question from the start (the boards draw it);
 * `onRemove` removes a build and says what came of it.
 */
export function MineBody({
  view,
  login,
  asking = null,
  onRemove,
}: {
  view: MineView;
  /** The person's login, for their Skills page; null leaves the words without the link. */
  login: string | null;
  asking?: string | null;
  onRemove: (build: string) => Promise<RemoveOutcome>;
}) {
  const [remove, setRemove] = useState<{ build: string; step: RemoveStep } | null>(
    asking ? { build: asking, step: 'asking' } : null,
  );
  // What the last removal came to, counted so each one is told and moves the focus.
  const [after, setAfter] = useState<{ outcome: 'removed' | 'reload'; build: string; count: number } | null>(null);
  useEffect(() => {
    if (!after) return;
    // A refused removal: the build is drawn as it is now, maybe in another list; its name takes the focus.
    if (after.outcome === 'reload') {
      const row = [...document.querySelectorAll<HTMLElement>('[data-build-mine-row]')].find(
        (each) => each.dataset.build === after.build,
      );
      const name = row?.querySelector<HTMLElement>('a');
      if (name) {
        name.focus();
        return;
      }
    }
    // The removed row took the focus with it: the list it was in takes it, or what the page shows now.
    for (const id of AFTER_REMOVE_IDS) {
      const heading = document.getElementById(id);
      if (heading) {
        heading.focus();
        return;
      }
    }
  }, [after]);

  // The same words twice in a row are read out again: every other one ends in a space a screen reader skips.
  const removedWords = after?.outcome === 'removed' ? `The build was removed.${after.count % 2 ? '' : '\u00a0'}` : '';
  const status = (
    <span role="status" aria-live="polite" className="sr-only" data-build-mine-status>
      {removedWords}
    </span>
  );
  if (isEmptyMine(view)) {
    return (
      <>
        <MineEmpty />
        {status}
      </>
    );
  }

  const confirm = async (build: string) => {
    setRemove({ build, step: 'removing' });
    setAfter(null);
    const outcome = await onRemove(build);
    setRemove((current) =>
      current?.build !== build ? current : outcome === 'failed' ? { build, step: 'failed' } : null,
    );
    if (outcome !== 'failed') setAfter((last) => ({ outcome, build, count: (last?.count ?? 0) + 1 }));
  };

  return (
    <div className="contents" data-build-mine="ready">
      {after?.outcome === 'reload' ? (
        <p role="status" className="m-0 text-sm" data-build-mine-notice>
          That build changed since this page was read, so it was not removed. It is shown here as it is now.
        </p>
      ) : null}
      {view.tests.length ? (
        <Section
          id="build-mine-waiting"
          title="Waiting for you"
          line="A test is the only thing that waits. Everything else moves when you say so in your agent."
        >
          <ul className={LIST_CLASS}>
            {view.tests.map((row) => (
              <TestRow key={`${row.build}:${row.kind}`} row={row} />
            ))}
          </ul>
        </Section>
      ) : null}
      {view.inProgress.length ? (
        <Section id="build-mine-progress" title="In progress">
          <ul className={LIST_CLASS}>
            {view.inProgress.map((row) => (
              <ProgressRow
                key={row.build}
                row={row}
                remove={remove?.build === row.build ? remove.step : null}
                onAsk={() =>
                  // One question at a time: a build being removed keeps its row until the answer comes.
                  setRemove((current) =>
                    current?.step === 'removing' ? current : { build: row.build, step: 'asking' },
                  )
                }
                onKeep={() => setRemove(null)}
                onConfirm={() => void confirm(row.build)}
              />
            ))}
          </ul>
          <SayLine />
        </Section>
      ) : null}
      {view.built.length ? (
        <Section id="build-mine-built" title="Built">
          <ul className={LIST_CLASS}>
            {view.built.map((row) => (
              <BuiltRow key={row.build} row={row} />
            ))}
          </ul>
        </Section>
      ) : null}
      {!view.tests.length && !view.inProgress.length ? (
        <p className="m-0 text-sm" data-build-mine-next>
          Nothing is in progress.{' '}
          <Link href={BUILD_PROJECTS_PATH} className="font-medium text-link hover:underline">
            Pick your next project
          </Link>
        </p>
      ) : null}
      <p className="m-0 text-xs text-muted-foreground" data-build-mine-skills>
        Built projects also show on{' '}
        {login ? (
          <Link href={buildSkillsPath(login)} className="font-medium text-link hover:underline">
            your Skills page
          </Link>
        ) : (
          'your Skills page'
        )}
        , for everyone. Builds in progress show only here.
      </p>
      {status}
    </div>
  );
}
