/** The three lists: stars on own repositories, contribution stars, followers. */
export type ShareCardList = 's' | 'c' | 'f';

/** Which fact a picture leads with: the ids a link may name to choose one. */
export type ShareCardVariant =
  | `global-${ShareCardList}`
  | `country-${ShareCardList}`
  | `lang:${string}`
  | `country-lang:${string}`
  | 'tier'
  | 'numbers';

/** The picture's colours: light, or dark when a link asks for it. */
export type ShareCardTheme = 'light' | 'dark';
