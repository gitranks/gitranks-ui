import 'server-only';

import { ProfileShareCard } from './profile-share-card';
import { fetchAvatar } from '@/badge/v3/avatars';
import { LESSON_CARD_HEADERS } from '@/components/learn/share/lesson-card-response';
import { isGithubLogin } from '@/lib/profile/profile-refresh';
import { type ShareCard, shareCardOf, shareCardUrlOf } from '@/lib/profile-share/share-card';
import type { ShareCardRead } from '@/lib/profile-share/share-card.data';
import { drawSocialCard } from '@/lib/social-card/social-card';

/** Every answer that is not the picture itself is kept nowhere, so a page shown again has its picture at once. */
const NOT_KEPT = { 'Cache-Control': 'private, no-store' } as const;

const text = (body: string, status: number, headers: Record<string, string> = {}) =>
  new Response(`${body}\n`, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', ...NOT_KEPT, ...headers },
  });

const notFound = () => text('Not found', 404);
const unavailable = () =>
  text('This picture cannot be drawn right now. Try again in a minute.', 503, { 'Retry-After': '60' });

/** The avatar is drawn at 76px: fetched a little larger, so it stays sharp. */
const AVATAR_SIZE = 80;

/** A profile's picture drawn as a PNG, with its avatar fetched first (a grey disk when it cannot be). */
export async function drawProfileCard(card: ShareCard): Promise<Uint8Array<ArrayBuffer>> {
  const avatar = await fetchAvatar(card.avatarUrl, AVATAR_SIZE);
  return drawSocialCard(<ProfileShareCard card={card} avatar={avatar} />);
}

/**
 * `/profile/<login>/card.png`: the picture a posted link to a profile shows, drawn under exactly the login as GitRanks
 * stores it and `?v=<version>`, with `lead=<id>` and `theme=dark` before it when a link chose them. Any other spelling
 * or query is a 308 to its current address (the automatic picture's for a lead this profile does not have), so no query
 * makes it draw again. Not found for anything that is not a login, no profile, or a profile with nothing to draw; 503 when it cannot
 * be read or drawn. Kept as a lesson's picture is.
 */
export async function profileCardResponse(
  login: string,
  search: string,
  read: (login: string) => Promise<ShareCardRead>,
  draw: (card: ShareCard) => Promise<Uint8Array<ArrayBuffer>> = drawProfileCard,
): Promise<Response> {
  if (!isGithubLogin(login)) return notFound();
  let found: ShareCardRead;
  try {
    found = await read(login);
  } catch {
    return unavailable();
  }
  if (found.failed) return unavailable();
  const asked = new URLSearchParams(search);
  const card = found.facts ? shareCardOf(found.facts, { lead: asked.get('lead'), theme: asked.get('theme') }) : null;
  if (!card) return notFound();
  const url = shareCardUrlOf(card);
  if (login !== card.login || search !== url.slice(url.indexOf('?'))) {
    return new Response(null, { status: 308, headers: { Location: url, ...NOT_KEPT } });
  }
  try {
    return new Response(await draw(card), { headers: LESSON_CARD_HEADERS });
  } catch (error) {
    console.error('Error drawing a profile card:', error);
    return unavailable();
  }
}
