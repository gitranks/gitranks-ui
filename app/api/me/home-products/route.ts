import { auth } from '@/auth';
import { noStoreJson } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { loadHomeProducts } from '@/lib/home/products-block.data';
import type { HomeProductsAnswer } from '@/lib/home/products-block-read';

/**
 * The home block's two cards for the signed-in person, asked by the browser once the page is up: `{ products }`, null
 * signed out (without asking the API) and on any failure. Never kept: the cards say what is there today.
 */
export const GET = auth(async function GET(req: AuthRequest) {
  const viewer = viewerOf(req);
  const answer: HomeProductsAnswer = { products: viewer ? await loadHomeProducts(viewer) : null };
  return noStoreJson(answer);
});
