import type { NextRequest } from 'next/server';

import { badgeSeenReporterFor } from '@/badge/badge-seen-reporter';
import { getBadgeResponse, parseEntityRef } from '@/badge/v3/badge-response';
import { loadBadgeOrg } from '@/badge/v3/load-org';
import { loadBadgeRepo } from '@/badge/v3/load-repo';
import { loadBadgeUser } from '@/badge/v3/load-user';

export async function GET(req: NextRequest, { params }: RouteContext<'/badge/user/[login]/[file]'>) {
  const { login, file } = await params;
  return getBadgeResponse(parseEntityRef('user', { login }), file, req.nextUrl.searchParams, {
    user: loadBadgeUser,
    org: loadBadgeOrg,
    repo: loadBadgeRepo,
    onImageServed: badgeSeenReporterFor(req),
  });
}
