'use client';

import { Action, Box } from './learn-home-box';
import { Eyebrow, Text, Title } from '@/components/workspace/ui/home-box';
import { dueLineOf, dueTitleOf, firstReviewTitleOf, type HomeReviewBox } from '@/lib/learn/home';
import { LEARN_REVIEW_PATH } from '@/lib/learn/paths';

export function ReviewBox({ box, lit, hints }: { box: HomeReviewBox; lit: boolean; hints: boolean }) {
  switch (box.kind) {
    case 'due':
      return (
        <Box lit={lit}>
          <Eyebrow>Due now</Eyebrow>
          <Title>{dueTitleOf(box.due)}</Title>
          <Text>{dueLineOf(box)}</Text>
          <Action lit={lit} hints={hints} href={LEARN_REVIEW_PATH} keyHint="R">
            Review now
          </Action>
        </Box>
      );
    case 'done-today':
      return (
        <Box quiet>
          <Eyebrow>Review</Eyebrow>
          <Title quiet>Done for today</Title>
          <Text>
            You repeated {box.repeated} {box.repeated === 1 ? 'lesson' : 'lessons'}.{box.next ? ` ${box.next}` : null}
          </Text>
        </Box>
      );
    case 'first':
      return (
        <Box quiet>
          <Eyebrow>Review</Eyebrow>
          <Title quiet>{firstReviewTitleOf(box.days)}</Title>
          <Text>We ask you again about what you learned, so it stays. It takes about 2 minutes.</Text>
        </Box>
      );
    case 'none-learned':
      return (
        <Box quiet>
          <Eyebrow>Review</Eyebrow>
          <Title quiet>Reviews start after your first lesson</Title>
          <Text>We ask you again about what you learned, so it stays.</Text>
        </Box>
      );
    case 'nothing':
      return (
        <Box quiet>
          <Eyebrow>Review</Eyebrow>
          <Title quiet>Nothing to repeat today</Title>
          {box.next ? <Text>{box.next}</Text> : null}
        </Box>
      );
  }
}
