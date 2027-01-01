/**
 * A segment of a page's URL, decoded; `null` when it does not decode, as for a stray `%`, which is what `%25` in the
 * URL of a ranking arrives as. The pages answer such a segment with a 404 instead of throwing.
 */
export function decodeRouteSegment(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}
