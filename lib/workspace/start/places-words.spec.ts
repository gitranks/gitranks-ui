import { describe, expect, it } from 'vitest';

import { placesRowOf, placesTextOf, placesWordsOf } from './places-words';
import type {
  ContributePlaceHolderFieldsFragment,
  ContributePlacesFieldsFragment,
} from '@/lib/workspace/graphql/start-page.generated';

const hosted = (id: string, repo: string, number: number): ContributePlaceHolderFieldsFragment => ({
  id,
  repo,
  number,
  agent: 'HOSTED',
  agentName: null,
});
const own = (
  id: string,
  repo: string,
  number: number,
  agentName: string | null,
): ContributePlaceHolderFieldsFragment => ({
  id,
  repo,
  number,
  agent: 'OWN',
  agentName,
});
const sentence = (places: ContributePlacesFieldsFragment) => {
  const words = placesWordsOf(places);
  return words ? `${placesTextOf(words.lead)} ${placesTextOf(words.rest)}` : null;
};

describe('the words for a full limit of attempts at a time (shared places)', () => {
  it('one place, the hosted agent’s: one more to allow, and the run', () => {
    const places = { holders: [hosted('A_7', 'acme/widgets', 7)], limit: 1, most: 3 };
    expect(sentence(places)).toBe(
      'Your hosted agent is working on acme/widgets#7. You run 1 issue at a time: the hosted agent and a plugin before version 1.0 share it. Allow 2 to start this one now, or start it when that run ends.',
    );
    expect(placesWordsOf(places)).toMatchObject({
      allow: 2,
      runs: { href: '/my/pull-requests/by-attempt/A_7', label: 'See the run' },
    });
  });

  it('both agents: each named, its own agent by the name it gave, and the runs on the pull requests page', () => {
    const places = {
      holders: [hosted('A_7', 'acme/widgets', 7), own('A_312', 'nova-db/nova', 312, 'Claude Code')],
      limit: 2,
      most: 3,
    };
    expect(sentence(places)).toBe(
      'Your hosted agent is working on acme/widgets#7, and Claude Code on nova-db/nova#312. You run 2 issues at a time, with the hosted agent and a plugin before version 1.0 together. Allow 3 to start this one now, or start it when one of them ends.',
    );
    expect(placesWordsOf(places)?.runs).toEqual({ href: '/my/pull-requests', label: 'See the runs' });
  });

  it('at the most: no offer, each agent with its issues, and when one can start', () => {
    const places = {
      holders: [
        hosted('A_7', 'acme/widgets', 7),
        own('A_312', 'nova-db/nova', 312, null),
        hosted('A_88', 'kite/router', 88),
      ],
      limit: 3,
      most: 3,
    };
    expect(placesWordsOf(places)?.allow).toBeNull();
    expect(sentence(places)).toBe(
      'Your hosted agent is working on acme/widgets#7 and kite/router#88, and your own agent on nova-db/nova#312. You run 3 issues at a time, the most, with the hosted agent and a plugin before version 1.0 together. You can start it when one of them ends.',
    );
  });

  it('a limit lowered under the runs going: one more than the places held, none past the most', () => {
    const two = [hosted('A_7', 'acme/widgets', 7), own('A_312', 'nova-db/nova', 312, 'Codex')];
    expect(placesWordsOf({ holders: two, limit: 1, most: 3 })?.allow).toBe(3);
    const three = [...two, hosted('A_88', 'kite/router', 88)];
    expect(placesWordsOf({ holders: three, limit: 1, most: 3 })?.allow).toBeNull();
  });

  it('none named: no words, the page says the limit alone', () => {
    expect(placesWordsOf({ holders: [], limit: 1, most: 3 })).toBeNull();
    expect(placesWordsOf(null)).toBeNull();
  });

  it('a row: the same sentence, and a link to allow one more in Settings, or at the most to the runs', () => {
    expect(placesRowOf({ holders: [hosted('A_7', 'acme/widgets', 7)], limit: 1, most: 3 })).toEqual({
      text: 'Your hosted agent is working on acme/widgets#7. You run 1 issue at a time: the hosted agent and a plugin before version 1.0 share it.',
      action: { href: '/my/settings/pull-requests#attempts', label: 'Allow 2 at a time' },
    });
    expect(placesRowOf({ holders: [hosted('A_7', 'acme/widgets', 7)], limit: 3, most: 3 })?.action).toEqual({
      href: '/my/pull-requests/by-attempt/A_7',
      label: 'See the run',
    });
  });
});
