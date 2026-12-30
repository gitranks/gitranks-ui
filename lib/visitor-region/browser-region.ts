import { isOutsideEuropeCode } from './europe';

/** The answer, kept for the tab so the country is looked up once. */
const REGION_KEY = 'visitor_region_v1';
/** Answered by the edge in front of the site, never by the site: a few lines about the request, its country among them. */
const TRACE_PATH = '/cdn-cgi/trace';
const TRACE_MS = 4_000;
/** One failure says little (a page being left stops its requests): asked once more, this much later. */
const RETRY_MS = 2_000;

type Region = 'europe' | 'elsewhere';

function readRegion(): Region | null {
  try {
    const kept = window.sessionStorage.getItem(REGION_KEY);
    return kept === 'europe' || kept === 'elsewhere' ? kept : null;
  } catch {
    return null;
  }
}

function keepRegion(region: Region) {
  try {
    window.sessionStorage.setItem(REGION_KEY, region);
  } catch {
    // Storage is off: looked up again on the next page.
  }
}

/** The country's line of the edge's answer (`loc=DE`); undefined when it could not be read. */
async function readCountry(): Promise<string | undefined> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TRACE_MS);
  try {
    const response = await fetch(TRACE_PATH, { cache: 'no-store', priority: 'low', signal: stop.signal });
    return response.ok ? /^loc=([A-Z]{2})$/m.exec(await response.text())?.[1] : undefined;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

async function findCountry(): Promise<string | undefined> {
  const country = await readCountry();
  if (country) return country;
  await new Promise((again) => setTimeout(again, RETRY_MS));
  return readCountry();
}

async function findRegion(): Promise<boolean> {
  const kept = readRegion();
  if (kept) return kept === 'elsewhere';
  const country = await findCountry();
  const isOutside = isOutsideEuropeCode(country);
  if (country && country !== 'XX') keepRegion(isOutside ? 'elsewhere' : 'europe');
  // Taken for Europe this once: the next to ask, on this page or another, looks again.
  if (!country) outside = undefined;
  return isOutside;
}

let outside: Promise<boolean> | undefined;

/**
 * Whether this visitor is outside Europe, so a note for our own counting may stay in their browser for longer than the
 * tab. No when the country cannot be told. Asked in the browser: pages are the same for everyone. Looked up once.
 */
export const isOutsideEurope = (): Promise<boolean> => {
  outside ??= findRegion();
  return outside;
};
