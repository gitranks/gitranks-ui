/**
 * A country or language segment of a ranking URL, decoded; `null` when it does not decode, as for a stray `%`, which is
 * what `%25` in the URL arrives as.
 * The ranking pages answer such a segment with a 404, as they do for a name no ranking has, instead of throwing.
 */
export function decodeRouteSegment(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}
