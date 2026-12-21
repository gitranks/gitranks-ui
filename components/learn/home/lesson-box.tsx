'use client';

import { Action, Box } from './learn-home-box';
import { Eyebrow, Text, Title } from '@/components/workspace/ui/home-box';
import { type HomeLessonBox, nextCourseLineOf } from '@/lib/learn/home';
import { learnLessonPath } from '@/lib/learn/learn-links';
import { coursePath, LEARN_COURSES_PATH } from '@/lib/learn/paths';

export function LessonBox({ box, lit, hints }: { box: HomeLessonBox; lit: boolean; hints: boolean }) {
  switch (box.kind) {
    case 'next':
      return (
        <Box lit={lit}>
          <Eyebrow>Next for you</Eyebrow>
          <Title>{box.lesson.title}</Title>
          {box.course ? <Text>{box.course}</Text> : null}
          <Action lit={lit} hints={hints} href={learnLessonPath(box.lesson.slug)}>
            Start lesson
          </Action>
        </Box>
      );
    case 'next-course':
      return (
        <Box lit={lit}>
          <Eyebrow>Next for you</Eyebrow>
          <Title>Pick your next course</Title>
          <Text>{nextCourseLineOf(box)}</Text>
          <Action lit={lit} hints={hints} href={coursePath(box.course.slug)}>
            Open {box.course.title}
          </Action>
        </Box>
      );
    case 'pick':
      return (
        <Box lit={lit}>
          <Eyebrow>Start here</Eyebrow>
          <Title>Pick what to learn</Title>
          <Text>A topic or a language. You can change it at any time.</Text>
          <Action lit={lit} hints={hints} href={LEARN_COURSES_PATH}>
            See the courses
          </Action>
        </Box>
      );
    case 'all-done':
      return (
        <Box quiet>
          <Eyebrow>Next for you</Eyebrow>
          <Title quiet>You finished every course we have</Title>
          <Text>We are writing more. We email you when a new course is out.</Text>
        </Box>
      );
  }
}
