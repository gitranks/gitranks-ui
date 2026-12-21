import { describe, expect, it } from 'vitest';

import { APPLY_RULES, applyPromptOf, applyRulesOf, registryLabelOf, registryNamesOf } from './apply-prompt';
import type { ApplyRegistryFragment } from './graphql/apply.generated';
import { ALL_REGISTRY_IDS, REGISTRIES as REGISTRIES_TABLE } from '@/lib/packages/registries';

const REGISTRIES: ApplyRegistryFragment[] = [
  { id: 'NPM', label: 'npm' },
  { id: 'PYPI', label: 'PyPI' },
  { id: 'GO', label: 'Go' },
];

describe('the rules', () => {
  it('are six, in the approved order, with no download numbers', () => {
    expect(APPLY_RULES.map(({ title }) => title)).toEqual([
      'Heavily used',
      'Few stars for its reach',
      'Maintained',
      'Safe to use',
      'Open source',
      'Linked both ways',
    ]);
    // Stars and the push keep their numbers; nothing else has one.
    const numbers = APPLY_RULES.flatMap(({ text }) => text.match(/\d[\d,]*/g) ?? []);
    expect(numbers).toEqual(['1,000', '12']);
  });
});

describe('Heavily used, by the registries listed', () => {
  const first = (registries: ApplyRegistryFragment[]) => applyRulesOf(registries)[0].text;

  it('names only listed registries with no download counts', () => {
    expect(first(REGISTRIES)).toBe(
      'Among the most downloaded packages in its registry. For Go, which publishes no download counts: many well-known GitHub projects depend on it.',
    );
    expect(first([...REGISTRIES, { id: 'MAVEN', label: 'Maven Central' }])).toContain(
      'For Go and Maven Central, which publish no download counts',
    );
  });

  it("reads which registries count no downloads from the site's registry table, not a list of its own", () => {
    // The API names the registries heroes come from: every row of the table, the site showing it yet or not.
    const listed = ALL_REGISTRY_IDS.map((id) => ({ id: REGISTRIES_TABLE[id].api, label: REGISTRIES_TABLE[id].label }));
    expect(first(listed)).toContain('For Go and Maven Central, which publish no download counts');
    // A registry the table does not list is not said to have none.
    expect(first([{ id: 'SWIFT' as never, label: 'Swift' }])).toBe(
      'Among the most downloaded packages in its registry.',
    );
    // One the table counts downloads for, however the API names it, is not either.
    expect(first([{ id: 'CRATES', label: 'crates.io' }])).toBe('Among the most downloaded packages in its registry.');
    // Nor is pub.dev while its first count is not read, nor NuGet or RubyGems: they publish counts.
    for (const [id, label] of [
      ['PUB', 'pub.dev'],
      ['NUGET', 'NuGet'],
      ['RUBYGEMS', 'RubyGems'],
    ] as const) {
      expect(first([{ id, label }]), id).toBe('Among the most downloaded packages in its registry.');
    }
  });

  it('says nothing of them when none is listed', () => {
    expect(first(REGISTRIES.slice(0, 2))).toBe('Among the most downloaded packages in its registry.');
    expect(applyRulesOf([])).toEqual(APPLY_RULES);
  });
});

describe('registry names', () => {
  it('lists them in words', () => {
    expect(registryNamesOf(REGISTRIES)).toBe('npm, PyPI and Go');
    expect(registryNamesOf(REGISTRIES.slice(0, 1))).toBe('npm');
    expect(registryNamesOf([])).toBe('');
  });

  it('writes a registry as the list does, else as the table does, and the API’s name for one neither holds', () => {
    expect(registryLabelOf(REGISTRIES, 'PYPI')).toBe('PyPI');
    // NuGet and RubyGems heroes are not read yet ("Registry not eligible yet"): the API's list leaves them out.
    expect(registryLabelOf(REGISTRIES, 'NUGET')).toBe('NuGet');
    expect(registryLabelOf(REGISTRIES, 'RUBYGEMS')).toBe('RubyGems');
    expect(registryLabelOf(REGISTRIES, 'SWIFT')).toBe('SWIFT');
    expect(registryLabelOf(REGISTRIES, null)).toBeNull();
  });
});

describe('the prompt', () => {
  it('names the package, its repository, every rule and the registries, and asks to change nothing', () => {
    const prompt = applyPromptOf({ registry: 'NPM', name: 'tiny-clamp', repository: 'octocat/tiny-clamp' }, REGISTRIES);
    expect(prompt).toContain(
      'Check whether the npm package tiny-clamp (github.com/octocat/tiny-clamp) fits the GitRanks Unsung hero slot',
    );
    applyRulesOf(REGISTRIES).forEach(({ title, text }, index) => {
      expect(prompt).toContain(`${index + 1}. ${title}: ${text}`);
    });
    expect(prompt).toContain('The package must be on one of these registries: npm, PyPI and Go.');
    expect(prompt).toContain('Do not change anything without asking me first.');
  });

  it('names no registry the list does not hold', () => {
    const prompt = applyPromptOf({ registry: 'NPM', name: 'tiny-clamp' }, REGISTRIES.slice(0, 2));
    expect(prompt).not.toMatch(/Maven|Go\b/);
  });

  it('spells the package as its registry does', () => {
    expect(applyPromptOf({ registry: 'PYPI', name: 'tidy_env', displayName: 'Tidy-Env' }, REGISTRIES)).toContain(
      'Check whether the PyPI package Tidy-Env fits',
    );
  });

  it('a nomination we could not find: the name as typed, no registry, no repository', () => {
    const prompt = applyPromptOf({ registry: null, name: 'left-padder' }, REGISTRIES);
    expect(prompt).toContain('Check whether the package left-padder fits');
    expect(prompt).not.toContain('github.com/left');
  });
});
