'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';

import { type CardAction, type CheckMode, KnownCard, KnownList, KnownSheet } from './check-parts';
import { useEnter, useFocusOnShow } from '@/components/learn/player/use-page-keys';
import { useKeyHints } from '@/lib/course-kit/use-key-hints';
import {
  checkIntroOf,
  checkTitleOf,
  handWordsOf,
  type KnownGroup,
  knownCountsOf,
  knownSlugsOf,
  type SheetDoes,
  sheetActionsOf,
  startOf,
  tickedFirstOf,
  toggledGroupOf,
  toggledLessonOf,
} from '@/lib/learn/check';
import { saveLearnKnownAction } from '@/lib/learn/check.actions';
import type { LearnKnownSavedFieldsFragment } from '@/lib/learn/graphql/check.generated';
import type { LearnLessonLinkFieldsFragment } from '@/lib/learn/graphql/lesson-page.generated';
import { learnLessonPath } from '@/lib/learn/learn-links';
import { coursePath, LEARN_COURSES_PATH } from '@/lib/learn/paths';

/**
 * The sheet: the check's result, or "What you know". The person ticks and unticks groups and lessons; nothing is saved
 * until they press the button, which saves and takes them where they start.
 */
export function CheckSheet({
  mode,
  course,
  groups,
  kept,
  check,
  onReload,
}: {
  mode: CheckMode;
  course: LearnLessonLinkFieldsFragment;
  groups: KnownGroup[];
  /** Marks the sheet does not show (paused lessons'), saved as they are. */
  kept: readonly string[];
  check: string | null;
  onReload: () => void;
}) {
  const [ticked, setTicked] = useState<ReadonlySet<string>>(() => tickedFirstOf(groups));
  const [opened, setOpened] = useState<ReadonlySet<string>>(() => new Set());
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const hints = useKeyHints();
  const router = useRouter();
  const titleRef = useFocusOnShow<HTMLHeadingElement>(true);

  const counts = knownCountsOf(groups, ticked);
  const start = startOf(groups, ticked);
  const firstLesson = startOf(groups, new Set());

  /** Saves `known`, then goes where `then` says, from what the save answered. */
  const save = useCallback(
    async (known: string[], then: (saved: LearnKnownSavedFieldsFragment['start']) => string) => {
      setSaving(true);
      setFailed(false);
      const saved = await saveLearnKnownAction({ course: course.slug, known, check });
      if (saved.ok && saved.data) return router.push(then(saved.data.start) as never);
      // A result saved already (another window): what stands is read again.
      if (!saved.ok && saved.error === 'CONFLICT') return onReload();
      setSaving(false);
      setFailed(true);
    },
    [course.slug, check, router, onReload],
  );

  const known = [...knownSlugsOf(groups, ticked), ...kept];
  const lessonOr =
    (fallback: LearnLessonLinkFieldsFragment | null) => (saved: LearnKnownSavedFieldsFragment['start']) => {
      const at = saved ?? fallback;
      return at ? learnLessonPath(at.slug) : coursePath(course.slug);
    };
  const acts: Record<SheetDoes, () => void> = {
    save: () => save(known, () => coursePath(course.slug)),
    'save-and-pick': () => save(known, () => LEARN_COURSES_PATH),
    'start-first': () => save([...kept], lessonOr(start)),
    'save-and-start': () => save(known, lessonOr(start)),
    'mark-nothing': () => save([...kept], lessonOr(firstLesson)),
  };
  const actions = sheetActionsOf(mode, groups, ticked);
  const primary: CardAction = { label: actions.primary.label, act: acts[actions.primary.does] };
  const secondary: CardAction | null = actions.secondary
    ? { label: actions.secondary.label, act: acts[actions.secondary.does] }
    : null;
  useEnter(saving ? null : primary.act);

  const list = (
    <KnownList
      groups={groups}
      ticked={ticked}
      opened={opened}
      onGroup={(group) => setTicked((now) => toggledGroupOf(group, now))}
      onLesson={(lesson) => setTicked((now) => toggledLessonOf(lesson, now))}
      onOpen={(group, open) =>
        setOpened((now) => {
          const next = new Set(now);
          if (open) next.add(group.slug);
          else next.delete(group.slug);
          return next;
        })
      }
    />
  );
  const card = (
    <KnownCard
      mode={mode}
      counts={counts}
      start={start}
      hand={mode === 'check' ? handWordsOf(groups, ticked) : null}
      primary={primary}
      secondary={secondary}
      hints={hints}
      saving={saving}
      failed={failed}
    />
  );
  return mode === 'known' ? (
    <KnownSheet
      state="known"
      titleRef={titleRef}
      title="What you already know in this course"
      intro="Tick the lessons you know without answering them, or untick the ones you want to learn after all. A lesson you learned by answering stays learned."
      list={list}
      card={card}
    />
  ) : (
    <KnownSheet
      state="result"
      titleRef={titleRef}
      title={checkTitleOf(groups)}
      intro={checkIntroOf(groups)}
      list={list}
      card={card}
    />
  );
}
