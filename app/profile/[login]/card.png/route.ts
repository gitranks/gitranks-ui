import { connection, type NextRequest } from 'next/server';

import { profileCardResponse } from '@/components/profile-share/profile-card-response';
import { loadShareCardFacts } from '@/lib/profile-share/share-card.data';

/**
 * The picture a posted link to a profile shows. Answered on request; its numbers come from a cached read under the
 * profile's tag, so a refresh shows on the next draw.
 */
export async function GET(req: NextRequest, { params }: RouteContext<'/profile/[login]/card.png'>) {
  await connection();
  const { login } = await params;
  return profileCardResponse(login, req.nextUrl.search, loadShareCardFacts);
}
