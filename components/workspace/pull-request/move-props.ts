import type { ReactNode } from 'react';

import type { ContributeAttemptDetail, ContributeView } from '@/lib/workspace/contribute.types';
import type { OrgAccess } from '@/lib/workspace/grant/org-access';
import type { ActionId } from '@/lib/workspace/pull-request/hard-stop';
import type { ContributionMoves } from '@/lib/workspace/session/contribution-moves';
import type { Move } from '@/lib/workspace/session/contribution-moves.types';

/** What every move card reads: its move, the contribution's model, the sessions it is about, and what rides under it. */
export type CardProps = {
  move: Move;
  model: ContributionMoves;
  /** The contribution's first attempt; undefined for a run whose first attempt is not known. */
  first?: ContributeAttemptDetail;
  /** The run the card is about: the one under way, or the one shown. */
  run?: ContributeAttemptDetail;
  view: ContributeView;
  now: Date;
  blocked: ReadonlySet<ActionId>;
  orgAccess: OrgAccess;
  /** Under the card: the proof's line, "Start a run anyway". */
  rider: ReactNode;
};
