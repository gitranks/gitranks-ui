/**
 * Where nothing is kept in the browser for our own counting beyond the open tab, as ISO 3166 codes: the EU, Iceland,
 * Liechtenstein, Norway, Switzerland and the UK, every territory of theirs with a code of its own, whatever law holds
 * there, and the four small states inside them. The Privacy policy names them (`app/privacy/sections/cookies.tsx`).
 */
const EUROPE = new Set(
  [
    'AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK',
    'IS LI NO CH GB',
    // Territories of Finland, France, Denmark, the Netherlands and Norway.
    'AX BL GF GP MF MQ NC PF PM RE TF WF YT FO GL AW BQ CW SX BV SJ',
    // Territories of the UK.
    'GG GI IM JE AI BM FK GS IO KY MS PN SH TC VG',
    'AD MC SM VA',
  ].flatMap((codes) => codes.split(' ')),
);

/** Whether a country is known and not one of those: `XX` is the edge's word for one it could not tell. */
export const isOutsideEuropeCode = (country: string | null | undefined): boolean =>
  !!country && /^[A-Z]{2}$/.test(country) && country !== 'XX' && !EUROPE.has(country);
