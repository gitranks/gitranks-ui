import { decodeRouteSegment } from './decode-route-segment';
import { GLOBAL_SCOPE } from './global-scope';
import { matchRouteName } from './match-route-name';
import { fetchCountries } from '@/graphql/helpers/fetch-countries';
import { fetchRepoLanguages } from '@/graphql/helpers/fetch-repo-languages';
import { fetchTopLanguages } from '@/graphql/helpers/top-languages';

/** The `global` pseudo-country used by the language routes. */
export { GLOBAL_SCOPE };

// Each of these decodes the segment it is given (`decodeRouteSegment` says what a page and `generateMetadata` get). One
// that does not decode resolves to `undefined`, so the page answers 404.

/**
 * The stored spelling of a country from the URL (`germany` → `Germany`), or `undefined` when
 * no country matches. Rankings are keyed by the stored spelling, so case variants render the
 * same data and canonicalize to it.
 */
export async function resolveCountryName(segment: string): Promise<string | undefined> {
  const name = decodeRouteSegment(segment);
  if (name === null) return undefined;

  const countries = await fetchCountries();

  return matchRouteName(
    countries.map((c) => c.name),
    name,
  );
}

/** `global` stays as is; a country resolves to its stored spelling (see `resolveCountryName`). */
export async function resolveCountryScope(segment: string): Promise<string | undefined> {
  return decodeRouteSegment(segment)?.toLowerCase() === GLOBAL_SCOPE ? GLOBAL_SCOPE : resolveCountryName(segment);
}

/**
 * The stored spelling of a language from the URL (`rust` → `Rust`), looked up among the most
 * popular languages. Others keep the URL spelling, decoded.
 */
export async function resolveLanguageName(segment: string): Promise<string | undefined> {
  const name = decodeRouteSegment(segment);
  if (name === null) return undefined;

  const languages = await fetchTopLanguages({ limit: 100 });

  return (
    matchRouteName(
      languages.map((l) => l.language),
      name,
    ) ?? name
  );
}

/** The stored spelling of a language with ranked repositories, or `undefined` when none matches. */
export async function resolveRepoLanguageName(segment: string): Promise<string | undefined> {
  const name = decodeRouteSegment(segment);
  if (name === null) return undefined;

  const languages = await fetchRepoLanguages();

  return matchRouteName(
    languages.flatMap((l) => (l.language ? [l.language] : [])),
    name,
  );
}
