import { FollowPromptLine } from './follow-prompt-line';
import { type FollowPromptPlacement, followPromptOf } from '@/lib/shell/follow-prompt';
import { FOLLOW_PROMPT_CLOSED_SCRIPT } from '@/lib/shell/follow-prompt-closed';

type FollowPromptProps = {
  placement: FollowPromptPlacement;
  className?: string;
};

/** The follow prompt under a page's content; nothing while its placement is off (`lib/shell/follow-prompt.ts`). */
export function FollowPrompt({ placement, className }: Readonly<FollowPromptProps>) {
  const prompt = followPromptOf(placement);
  return (
    prompt && (
      <>
        <script dangerouslySetInnerHTML={{ __html: FOLLOW_PROMPT_CLOSED_SCRIPT }} />
        <FollowPromptLine {...prompt} className={className} />
      </>
    )
  );
}
