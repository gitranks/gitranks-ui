'use client';

import { FairUseAppealForm } from './fair-use-appeal';
import { CONTACT_EMAIL } from '@/lib/legal';
import { sendFairUseAppeal } from '@/lib/workspace/fair-use/send-appeal';
import type { FairUseAppealFieldsFragment } from '@/lib/workspace/graphql/fair-use.generated';

/**
 * A closed access with the request to look again wired: the closing words, the form, and the other way to ask, by
 * email. An API that does not take requests yet fails the send, and email is the way that is left.
 */
export function FairUseAppealLive({ appeal = null }: { appeal?: FairUseAppealFieldsFragment | null }) {
  return (
    <div className="flex flex-col gap-3" data-fair-use-appeal-live="">
      <FairUseAppealForm appeal={appeal} onSend={sendFairUseAppeal} />
      <p className="m-0 text-sm text-muted-foreground">
        You can also write to us at{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-link hover:underline">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </div>
  );
}
