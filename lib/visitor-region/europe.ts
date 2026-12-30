/**
 * Where nothing is kept in the browser for our own counting beyond the open tab, as ISO 3166 codes: the EU with Åland
 * and the French overseas regions, where its law holds and which have codes of their own; Iceland, Liechtenstein and
 * Norway; Switzerland; the UK.
 */
const EUROPE = new Set(
  (
    'AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK AX GF GP MF MQ RE YT ' +
    'IS LI NO CH GB'
  ).split(' '),
);

/** Whether a country is known and not one of those: `XX` is the edge's word for one it could not tell. */
export const isOutsideEuropeCode = (country: string | null | undefined): boolean =>
  !!country && /^[A-Z]{2}$/.test(country) && country !== 'XX' && !EUROPE.has(country);
