import type { ReactElement } from 'react';

import type { CardPalette } from './schemes';

/** A card or chart, drawn once per palette. */
export type Drawing = { width: number; height: number; draw: (palette: CardPalette) => ReactElement };
