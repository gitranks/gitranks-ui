import { revalidateTag } from 'next/cache';
import { type NextRequest, NextResponse } from 'next/server';
import type { Session } from 'next-auth';

import { auth } from '@/auth';
import { signedFetch } from '@/lib/signed-fetch';
import { isGithubLogin, profileCacheTag } from '@/utils/profile-refresh';

export type AuthRequest = NextRequest & { auth: Session | null };

export const POST = auth(async function POST(req: AuthRequest, { params }) {
  if (!req.auth) {
    // A page still holding a session that is gone (signed out in another tab, say).
    return NextResponse.json({ message: 'Not authenticated', signInAgain: true }, { status: 401 });
  }

  // An identity sign-in left us no token; its one refresh a day goes through /api/daily-refresh.
  if (req.auth.user.authMode !== 'token') {
    return NextResponse.json({ message: 'Your own GitHub token is needed' }, { status: 403 });
  }

  // The token no longer refreshes: the fetch would run on a sign-in GitHub has dropped and fail. A new sign-in first.
  if (req.auth.error) {
    return NextResponse.json({ message: 'Your GitHub sign-in expired', signInAgain: true }, { status: 401 });
  }

  const { login } = await params;
  const { user } = req.auth;

  const response = await signedFetch(
    '/user/fetch',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userLogin: user.githubLogin,
        loginToFetch: login,
      }),
    },
    'client',
    user.githubLogin,
  );

  const responseData = await response.json();

  if (!response.ok) {
    return NextResponse.json({ message: 'Failed to fetch user', error: responseData }, { status: response.status });
  }

  // The fetch is now under way, so a reload shows its progress instead of the cached profile.
  if (isGithubLogin(login)) {
    revalidateTag(profileCacheTag(login), { expire: 0 });
  }

  return NextResponse.json(responseData);
});
