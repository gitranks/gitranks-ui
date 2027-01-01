import type { Route } from 'next';

import type {
  ContributePlaceHolderFieldsFragment,
  ContributePlacesFieldsFragment,
} from '@/lib/workspace/graphql/start-page.generated';
import { pullRequestByAttemptPath, WORKSPACE_ANCHORS, WORKSPACE_PATHS } from '@/lib/workspace/paths';

/**
 * The words for a full limit of attempts at a time, which the hosted agent and the viewer's own agent share: who holds
 * each place, the limit, and one more place to allow while the setting takes it.
 */

/** A piece of a sentence: words, or an issue that links its run. */
export type PlacesPart = string | { label: string; href: Route };

export type PlacesWords = {
  /** Who works on what: the sentence said first and strongest. */
  lead: PlacesPart[];
  /** The limit, and what can be done about it. */
  rest: PlacesPart[];
  /** The limit to allow next, one more than now; null at the most the setting takes. */
  allow: number | null;
  /** The run (one holder) or the runs (several). */
  runs: { href: Route; label: string };
};

type Group = { who: string; holders: ContributePlaceHolderFieldsFragment[] };

/** The holders by agent, in their order: the hosted agent's runs, and each own agent's by its name. */
function groupsOf(holders: ContributePlaceHolderFieldsFragment[], hosted: string): Group[] {
  const groups = new Map<string, Group>();
  for (const holder of holders) {
    const who = holder.agent === 'HOSTED' ? hosted : (holder.agentName ?? 'your own agent');
    const group = groups.get(who) ?? { who, holders: [] };
    group.holders.push(holder);
    groups.set(who, group);
  }
  return [...groups.values()];
}

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "acme/widgets#7", "acme/widgets#7 and kite/router#88", each linking its run. */
function refsOf(holders: ContributePlaceHolderFieldsFragment[]): PlacesPart[] {
  return holders.flatMap((holder, index) => [
    ...(index === 0 ? [] : [index === holders.length - 1 ? ' and ' : ', ']),
    { label: `${holder.repo}#${holder.number}`, href: pullRequestByAttemptPath(holder.id) },
  ]);
}

function runsOf(holders: ContributePlaceHolderFieldsFragment[]): PlacesWords['runs'] {
  if (holders.length === 1) return { href: pullRequestByAttemptPath(holders[0].id), label: 'See the run' };
  const hostedOnly = holders.every((holder) => holder.agent === 'HOSTED');
  return { href: hostedOnly ? WORKSPACE_PATHS.agentRuns : WORKSPACE_PATHS.pullRequests, label: 'See the runs' };
}

/** Whom the limit counts: the hosted agent, which the words name where it holds every place. */
const withWhom = (holders: ContributePlaceHolderFieldsFragment[]) =>
  holders.every((holder) => holder.agent === 'HOSTED') ? ' with the hosted agent' : '';

const limitText = (limit: number, holders: ContributePlaceHolderFieldsFragment[]) =>
  `You run ${limit} ${limit === 1 ? 'issue' : 'issues'} at a time${withWhom(holders)}.`;

/**
 * The words for `places`; null when no holder is named (the page then says the limit alone). The next limit to allow
 * is one more than the places held, which can outnumber the limit (a setting lowered under the runs going); none past
 * the most the setting takes.
 */
export function placesWordsOf(places: ContributePlacesFieldsFragment | null | undefined): PlacesWords | null {
  if (!places?.holders.length) return null;
  const { holders, limit, most } = places;
  const next = Math.max(limit, holders.length) + 1;
  const allow = next <= most ? next : null;
  const ends = `start it when ${holders.length === 1 ? 'that run' : 'one of them'} ends`;
  const lead: PlacesPart[] = [
    ...groupsOf(holders, 'your hosted agent').flatMap((group, index) =>
      index === 0
        ? [`${capitalized(group.who)} is working on `, ...refsOf(group.holders)]
        : [`, and ${group.who} on `, ...refsOf(group.holders)],
    ),
    '.',
  ];
  const rest =
    allow === null
      ? `You run ${limit} issues at a time, the most${withWhom(holders) && `,${withWhom(holders)}`}. You can ${ends}.`
      : `${limitText(limit, holders)} Allow ${allow} to start this one now, or ${ends}.`;
  return { lead, rest: [rest], allow, runs: runsOf(holders) };
}

/** The parts as plain text, for a line with no links of its own. */
export const placesTextOf = (parts: PlacesPart[]): string =>
  parts.map((part) => (typeof part === 'string' ? part : part.label)).join('');

/**
 * A row's words for its refused hosted Start: who holds the places and the limit, with one link, to allow one more
 * place in Settings or, at the most, to the runs.
 */
export function placesRowOf(
  places: ContributePlacesFieldsFragment | null | undefined,
): { text: string; action: PlacesWords['runs'] } | null {
  const words = placesWordsOf(places);
  if (!words || !places) return null;
  if (words.allow === null)
    return { text: `${placesTextOf(words.lead)} ${placesTextOf(words.rest)}`, action: words.runs };
  return {
    text: `${placesTextOf(words.lead)} ${limitText(places.limit, places.holders)}`,
    action: { href: WORKSPACE_ANCHORS.attemptsRow, label: `Allow ${words.allow} at a time` },
  };
}
