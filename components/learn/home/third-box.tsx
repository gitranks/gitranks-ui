'use client';

import { Action, Box } from './learn-home-box';
import { HomeIssuesEmail } from '@/components/learn/home/home-issues-email';
import { Eyebrow, Text, Title } from '@/components/workspace/ui/home-box';
import type { LearnMergedFixFieldsFragment } from '@/lib/learn/graphql/real-issues.generated';
import { LEARN_ISSUES_PATH } from '@/lib/learn/learn-links';
import {
  fixBoxIssuesLineOf,
  fixBoxWordsOf,
  type HomeThirdBox,
  issuesBoxWordsOf,
  mergedBoxWordsOf,
  myFixPathOf,
  NO_ISSUES_BOX_WORDS,
} from '@/lib/learn/real-issues';

/**
 * The person's fix merged in the last 7 days, as the board draws it: the lesson it made Mastered, and their Skills page.
 * Never lit: nothing waits on them.
 */
function MergedBox({
  fix,
  hints,
  skillsHref,
}: {
  fix: LearnMergedFixFieldsFragment;
  hints: boolean;
  skillsHref: string | null;
}) {
  const words = mergedBoxWordsOf(fix);
  return (
    <Box kind="merged">
      <Eyebrow>{words.eyebrow}</Eyebrow>
      <Title>{words.title}</Title>
      <Text>{words.text}</Text>
      {skillsHref ? (
        <Action lit={false} hints={hints} href={skillsHref}>
          {words.button}
        </Action>
      ) : null}
    </Box>
  );
}

/**
 * The third box, always there once its reads answer: the person's fix that needs them (lit, with the open issues a
 * quiet line under it); else their fix merged in the last 7 days; else a fix of theirs followed to its end; else the
 * open issues that fit them; else quiet, with the email for a new one. Its button names a page that exists: the fix's
 * own page, Issues, or the person's Skills page.
 */
export function ThirdBox({
  box,
  lit,
  hints,
  skillsHref,
}: {
  box: HomeThirdBox;
  lit: boolean;
  hints: boolean;
  skillsHref: string | null;
}) {
  if (box.kind === 'fix') {
    const words = fixBoxWordsOf(box.row, box.state);
    const needsYou = box.state === 'needs-you';
    const issues = needsYou ? fixBoxIssuesLineOf(box.openIssues) : null;
    const href = words.button.to === 'fix' ? myFixPathOf(box.row) : skillsHref;
    return (
      <Box lit={lit} kind="fix" state={box.state}>
        <Eyebrow chip={needsYou}>{words.eyebrow}</Eyebrow>
        <Title>{words.title}</Title>
        <Text>{words.text}</Text>
        {issues ? (
          <p className="m-0 text-xs text-muted-foreground" data-third-box-issues="">
            {issues}
          </p>
        ) : null}
        {href ? (
          <Action lit={lit} hints={hints} href={href}>
            {words.button.label}
          </Action>
        ) : null}
      </Box>
    );
  }
  if (box.kind === 'merged') {
    return <MergedBox fix={box.fix} hints={hints} skillsHref={skillsHref} />;
  }
  if (box.kind === 'none') {
    return (
      <Box quiet kind="none">
        <Eyebrow>{NO_ISSUES_BOX_WORDS.eyebrow}</Eyebrow>
        <Title quiet>{NO_ISSUES_BOX_WORDS.title}</Title>
        <Text>{NO_ISSUES_BOX_WORDS.text}</Text>
        <HomeIssuesEmail on={box.emailOn} to={box.emailTo} />
      </Box>
    );
  }
  const words = issuesBoxWordsOf(box.count);
  return (
    <Box lit={lit} kind="issues">
      <Eyebrow>Fix a real issue</Eyebrow>
      <Title>{words.title}</Title>
      <Text>{words.text}</Text>
      <Action lit={lit} hints={hints} href={LEARN_ISSUES_PATH}>
        {words.button}
      </Action>
    </Box>
  );
}
