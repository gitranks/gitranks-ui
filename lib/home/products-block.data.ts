import 'server-only';

import { homeProductsOf } from './products-block-read';
import type { HomeProducts } from './products-block-words';
import { graphqlDirect } from '@/lib/graphql/graphql-direct';
import { HomeProductsDocument } from '@/lib/home/graphql/home-products.generated';

/**
 * The home block's two cards for a signed-in person, read when their browser asks: null when the API has none for them
 * and on any failure, so the block keeps its promotions.
 */
export async function loadHomeProducts(githubLogin: string): Promise<HomeProducts | null> {
  try {
    const { homeProducts } = await graphqlDirect(HomeProductsDocument, undefined, { source: 'client', githubLogin });
    return homeProductsOf(homeProducts);
  } catch {
    return null;
  }
}
