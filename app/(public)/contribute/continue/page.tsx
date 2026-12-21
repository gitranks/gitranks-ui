import type { Metadata } from 'next';

import { ContinueScreen } from '@/components/contribute/screens/continue-view';
import { CONTINUE_HEAD } from '@/lib/contribute/continue-page';

export const metadata: Metadata = {
  title: 'Continue in another agent',
  description: CONTINUE_HEAD.lead,
};

/** The preview list's until the launch, then every visitor's (the proxy decides); it reads nothing of theirs. */
export default function ContinuePage() {
  return <ContinueScreen />;
}
