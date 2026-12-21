import type { Route } from 'next';

import {
  canonicalNameOf,
  DEFAULT_REGISTRY,
  isNameSegmentCount,
  isRegistryId,
  type RegistryId,
  segmentsOfName,
} from '@/lib/packages/registries';

/** The last segment of a package's facts in markdown: `/package/<registry>/<name>/facts.md`. */
const PACKAGE_MARKDOWN_FILE = 'facts.md';

/**
 * The name's segments of a path's package segments that ask for its facts in markdown (`x/facts.md`,
 * `@scope/x/facts.md`), or `null` for any other: the segments before the file must be as many as a name on the
 * registry takes, so a scoped npm package named `facts.md` (`@scope/facts.md`) is a page.
 */
export function packageMarkdownNameOf(registry: RegistryId, segments: readonly string[]): string[] | null {
  if (segments.at(-1) !== PACKAGE_MARKDOWN_FILE) return null;
  const name = segments.slice(0, -1);
  return isNameSegmentCount(registry, name) ? name : null;
}

/**
 * Where the proxy answers a package's facts in markdown from: the packages API route's `facts.md` action, for
 * `/package/<registry>/<name>/facts.md`; `null` for any other path.
 */
export function packageMarkdownRewriteOf(pathname: string): string | null {
  const [section, registry, ...rest] = pathname.split('/').slice(1);
  if (section !== 'package' || !isRegistryId(registry)) return null;
  const name = packageMarkdownNameOf(registry, rest);
  return name ? `/api/packages/${registry}/${name.join('/')}/${PACKAGE_MARKDOWN_FILE}` : null;
}

/**
 * One cache tag per package, lower case whatever the spelling, and in the spelling the site's addresses use where the
 * registry takes several as one name (PyPI: `package:pypi/zope-interface` for `zope.interface`):
 * `package:<registry>/<name>`. Whatever sets or expires a package's cache tag writes it with this.
 */
export function packageCacheTag(registry: RegistryId, name: string) {
  return `package:${registry}/${canonicalNameOf(registry, name)}`.toLowerCase();
}

/**
 * A package's page: `/package/<registry>/<name>`, the name in the segments the registry's names take (npm: a scoped
 * name as `/package/npm/@scope/name`). A leading `@` stays as it is, so a page has one address; anything else in a
 * segment is percent-encoded.
 */
export function packagePath(name: string, registry: RegistryId = DEFAULT_REGISTRY) {
  const parts = segmentsOfName(registry, name).map((part) => encodeURIComponent(part).replace(/^%40/, '@'));
  return `/package/${encodeURIComponent(registry)}/${parts.join('/')}` as Route;
}

/** Where package numbers are explained. */
export const PACKAGE_METHODOLOGY_PATH = '/methodology/packages' as Route;

/** A page of a package ranking: `/packages/npm/downloads/1`. */
export function packageRankingPath(by: string, page: number | string = 1, registry: RegistryId = DEFAULT_REGISTRY) {
  return `/packages/${encodeURIComponent(registry)}/${encodeURIComponent(by)}/${page}` as Route;
}
