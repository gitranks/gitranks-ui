import { entityName } from './badge-options';
import type { BadgeDefinition } from '@/badge/v3/catalogue.types';
import { awaitsRead, type EntityFacts } from '@/badge/v3/facts';
import { awaitsReadFor } from '@/badge/v3/pending';
import type { EntityKind } from '@/badge/v3/types';
import { type BuilderState, type BuilderStep, entityLabel, packageRefOf, stepOf } from '@/lib/badge/builder-state';
import type { FactsState } from '@/lib/badge/facts-state';
import { anyRegistryPackageText, REGISTRIES } from '@/lib/packages/registries';

const KIND_NAMES: Record<EntityKind, string> = {
  user: 'developer',
  org: 'organization',
  repo: 'repository',
  package: anyRegistryPackageText(),
};

const KIND_LABELS = {
  user: 'developer',
  org: 'organization',
  repo: 'repository',
} as const;

/** "developer", "repository", "npm package": what an entity is, a package with its registry. */
export const kindLabelOf = (facts: EntityFacts) =>
  facts.kind === 'package' ? `${REGISTRIES[facts.registry].label} package` : KIND_LABELS[facts.kind];

/** What a badge is called by its format: "the “stars” card". */
export const FORMAT_NAMES: Record<BadgeDefinition['format'], string> = {
  shield: 'badge',
  card: 'card',
  chart: 'chart',
};

/**
 * Whether the builder says the entity waits on a read: a developer whose first read is running, or a repository
 * without its star history when the URL's badge reads that history (see `awaitsReadFor`). Rank, language and stars
 * badges draw the same without it, so the note never shows for them.
 */
export function showsReadNote(facts: EntityFacts, badge: BadgeDefinition | null): boolean {
  if (facts.kind === 'user') return awaitsRead(facts);
  return !!badge && badge.entity === facts.kind && awaitsReadFor(facts, badge.id);
}

/**
 * The step the builder shows, and why it is not the one the URL asks for: an entity it cannot find goes back to
 * step 1; a badge with nothing to show for the entity (one kept from the gallery, say) goes back to step 2.
 * `badgeAvailable` tells whether the URL's badge, its options settled, has something to show for the entity.
 */
export function builderView(
  state: Pick<BuilderState, 'kind' | 'name' | 'badge' | 'embed'>,
  { wellFormed, factsState, badgeAvailable }: { wellFormed: boolean; factsState: FactsState; badgeAvailable: boolean },
): { step: BuilderStep; notice: string | null } {
  const step = stepOf(state);
  if (step === 'find' || !state.kind || !state.name) return { step, notice: null };
  if (!wellFormed || factsState.status === 'missing') {
    // A package named with its registry says that registry: "no npm package called …".
    const pkg = state.kind === 'package' ? packageRefOf(state.name) : null;
    const kindName = pkg ? `${REGISTRIES[pkg.registry].label} package` : KIND_NAMES[state.kind];
    return {
      step: 'find',
      notice: `GitRanks has no ${kindName} called “${entityLabel(state.kind, state.name)}” yet.`,
    };
  }
  if (factsState.status === 'error') {
    return { step: 'find', notice: 'GitRanks could not look that up just now. Try again in a moment.' };
  }
  if (factsState.status === 'found' && state.badge && !badgeAvailable) {
    return {
      step: 'badge',
      notice: `The “${state.badge.title}” ${FORMAT_NAMES[state.badge.format]} has nothing to show for ${entityLabel(factsState.facts.kind, entityName(factsState.facts))} right now. Pick another one.`,
    };
  }
  return { step, notice: null };
}
