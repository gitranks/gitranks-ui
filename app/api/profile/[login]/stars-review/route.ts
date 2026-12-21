import { NextResponse } from 'next/server';

import { auth } from '@/auth';
import { signedOut } from '@/lib/api/respond';
import { type AuthRequest, viewerOf } from '@/lib/auth/route-viewer';
import { isGithubLogin } from '@/lib/profile/profile-refresh';
import { signedFetch } from '@/lib/signed-fetch';

/** Answers the page reads, passed on as they came; any other answer becomes a bare failure. */
const PASSED_STATUSES = new Set([200, 403, 404, 409]);

const passOn = async (response: Response) => {
  if (!PASSED_STATUSES.has(response.status)) {
    return NextResponse.json({ message: 'Stars review request failed' }, { status: response.status });
  }

  const responseData = await response.json().catch(() => null);

  return NextResponse.json(responseData, { status: response.status });
};

/** The profile owner's view of the review of their stars. */
export const GET = auth(async function GET(req: AuthRequest, { params }) {
  const githubLogin = viewerOf(req);
  if (!githubLogin) {
    return signedOut();
  }

  const { login } = await params;

  if (!isGithubLogin(login)) {
    return NextResponse.json({ message: 'Invalid login' }, { status: 400 });
  }

  const response = await signedFetch(`/user/stars-review/${login}`, {}, 'client', githubLogin);

  return passOn(response);
});

/** The profile owner reports that the review is a mistake. */
export const POST = auth(async function POST(req: AuthRequest, { params }) {
  const githubLogin = viewerOf(req);
  if (!githubLogin) {
    return signedOut();
  }

  const { login } = await params;

  if (!isGithubLogin(login)) {
    return NextResponse.json({ message: 'Invalid login' }, { status: 400 });
  }

  const response = await signedFetch(
    '/user/stars-review/report',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login }),
    },
    'client',
    githubLogin,
  );

  return passOn(response);
});
