/**
 * A segment of a page's URL, decoded; `null` when it does not decode, as for a stray `%`. The pages answer such a
 * segment with a 404 instead of throwing. `generateMetadata` gets its params decoded already, so `%25` in the URL
 * reaches it as `%`; a page and a layout get `%25`.
 */
export function decodeRouteSegment(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}
