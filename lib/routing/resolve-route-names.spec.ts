import { describe, expect, it, vi } from 'vitest';

import {
  resolveCountryName,
  resolveCountryScope,
  resolveLanguageName,
  resolveRepoLanguageName,
} from './resolve-route-names';
import { fetchCountries } from '@/graphql/helpers/fetch-countries';
import { fetchRepoLanguages } from '@/graphql/helpers/fetch-repo-languages';
import { fetchTopLanguages } from '@/graphql/helpers/top-languages';

vi.mock('@/graphql/helpers/fetch-repo-languages', () => ({ fetchRepoLanguages: vi.fn() }));
vi.mock('@/graphql/helpers/fetch-countries', () => ({ fetchCountries: vi.fn() }));
vi.mock('@/graphql/helpers/top-languages', () => ({ fetchTopLanguages: vi.fn() }));

vi.mocked(fetchRepoLanguages).mockResolvedValue([
  { language: 'Rust', repos: 10, stars: 0 },
  { language: 'C#', repos: 5, stars: 0 },
  { language: null, repos: 3, stars: 0 },
]);

vi.mocked(fetchCountries).mockResolvedValue([
  { name: 'Germany', flag: '🇩🇪' },
  { name: "Côte d'Ivoire", flag: '🇨🇮' },
]);
vi.mocked(fetchTopLanguages).mockResolvedValue([{ language: 'Rust' }, { language: 'C#' }]);

describe('a segment that does not decode', () => {
  it.each([
    ['resolveCountryName', resolveCountryName],
    ['resolveCountryScope', resolveCountryScope],
    ['resolveLanguageName', resolveLanguageName],
    ['resolveRepoLanguageName', resolveRepoLanguageName],
  ])('resolves to nothing in %s', async (_name, resolve) => {
    await expect(resolve('%')).resolves.toBeUndefined();
    await expect(resolve('Germany%')).resolves.toBeUndefined();
  });
});

describe('resolveCountryName', () => {
  it.each([
    ['germany', 'Germany'],
    ['C%C3%B4te%20d%27Ivoire', "Côte d'Ivoire"],
    ['Atlantis', undefined],
  ])('resolves %s to %s', async (segment, expected) => {
    await expect(resolveCountryName(segment)).resolves.toBe(expected);
  });
});

describe('resolveCountryScope', () => {
  it.each([
    ['global', 'global'],
    ['Global', 'global'],
    ['germany', 'Germany'],
    ['Atlantis', undefined],
  ])('resolves %s to %s', async (segment, expected) => {
    await expect(resolveCountryScope(segment)).resolves.toBe(expected);
  });
});

describe('resolveLanguageName', () => {
  it.each([
    ['rust', 'Rust'],
    ['C%23', 'C#'],
    ['Visual%20Basic', 'Visual Basic'],
  ])('resolves %s to %s', async (segment, expected) => {
    await expect(resolveLanguageName(segment)).resolves.toBe(expected);
  });
});

describe('resolveRepoLanguageName', () => {
  it.each([
    ['Rust', 'Rust'],
    ['rust', 'Rust'],
    ['RUST', 'Rust'],
    ['c#', 'C#'],
    ['C%23', 'C#'],
  ])('resolves %s to %s', async (name, expected) => {
    await expect(resolveRepoLanguageName(name)).resolves.toBe(expected);
  });

  it.each(['null', 'Null', 'Cobol', ''])('matches no language for %j', async (name) => {
    await expect(resolveRepoLanguageName(name)).resolves.toBeUndefined();
  });
});
