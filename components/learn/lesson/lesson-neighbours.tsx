'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { use } from 'react';

import { LessonSettingContext } from '@/components/course-kit/player/lesson-setting';
import { learnLessonPath } from '@/lib/learn/learn-links';
import { isFirstOfGroup, isLastOfGroup, type LearnLesson, type LessonPlace } from '@/lib/learn/lesson-page';
import { cn } from '@/lib/utils';

const CARD = 'flex flex-col gap-1 rounded-xl border bg-card p-4 hover:bg-accent';

/**
 * Previous and next: two cards, the next one always on the right. On a group's first or last lesson the card says it
 * goes to another group. In a setting (a lesson opened inside an interview plan), once it is known, a card leads
 * where the setting says, and a card that would leave it is hidden.
 */
export function LessonNeighbours({
  lesson,
  place,
}: {
  lesson: Pick<LearnLesson, 'previous' | 'next' | 'group'>;
  place: Pick<LessonPlace, 'index' | 'count'>;
}) {
  const setting = use(LessonSettingContext)?.setting ?? null;
  const hrefOf = (slug: string): Route | null => (setting ? setting.neighbourOf(slug) : learnLessonPath(slug));
  const previous = lesson.previous ? hrefOf(lesson.previous.slug) : null;
  const next = lesson.next ? hrefOf(lesson.next.slug) : null;
  if (!previous && !next) return null;
  return (
    <nav className="grid grid-cols-2 gap-3" aria-label={`More in ${lesson.group.title}`} data-lesson-neighbours="">
      {lesson.previous && previous ? (
        <Link href={previous} className={CARD} data-lesson-previous="">
          <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
            {isFirstOfGroup(place) ? 'Previous group' : 'Previous lesson'}
          </span>
          <span className="text-sm font-medium">{lesson.previous.title}</span>
        </Link>
      ) : null}
      {lesson.next && next ? (
        <Link href={next} className={cn(CARD, 'col-start-2 text-right')} data-lesson-next="">
          <span className="inline-flex items-center justify-end gap-2 text-xs text-muted-foreground">
            {isLastOfGroup(place) ? 'Next group' : 'Next lesson'}
            <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
          </span>
          <span className="text-sm font-medium">{lesson.next.title}</span>
        </Link>
      ) : null}
    </nav>
  );
}
