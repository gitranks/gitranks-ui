import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

import { auth } from '@/auth';
import { tokenSignInEnded } from '@/lib/auth/http-adapter';
import type { AuthRequest } from '@/lib/auth/route-viewer';
import { isGithubLogin, profileCacheTag } from '@/lib/profile/profile-refresh';
import { signedFetch } from '@/lib/signed-fetch';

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

  // Asked before the fetch, which would fail with no reason the page could show.
  if (user.githubLogin && (await tokenSignInEnded(user.githubLogin))) {
    return NextResponse.json({ message: 'Your GitHub sign-in expired', signInExpired: true }, { status: 409 });
  }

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
