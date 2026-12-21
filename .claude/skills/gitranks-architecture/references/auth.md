# Who is signed in, and what a route handler answers

`lib/auth/` holds everything about the sign-in; `auth.ts` and `auth.config.ts` stay at the root, where the framework expects them.

## Who is asking

| Where | Ask | From |
| --- | --- | --- |
| A page, a server action, a server read | `viewerLogin()`, `viewerEmail()`, read once per request | `lib/auth/viewer.ts` |
| A route handler under `auth()` | `viewerOf(req)`; its request is an `AuthRequest` | `lib/auth/route-viewer.ts` |
| The proxy, or a handler that must not renew the session cookie | `sessionTokenOf(req)`, then its login only without `error` | `lib/auth/session-token.ts` |
| The browser, before the session is read | `hasSessionHint(document.cookie)`: a hint, never a proof | `lib/auth/session-hint.ts` |

- A session that carries `error` needs a new sign-in: it is signed out for every read and write. `viewerLogin` and `viewerOf` hold that rule, so a handler never reads `req.auth?.user.githubLogin` itself. `req.auth` is read directly only for something `viewerOf` does not give (the email, the user id, how they signed in), after `viewerOf` gave a login. `api/profile/[login]` alone reads `error` itself, because it answers an expired sign-in in words of its own.
- The person is always the session's, never one named in the request. A login in a query only keys the browser's copy of an answer.
- No type is imported from a route handler's file: a shared one goes to `lib/` or `types/`.

## What a handler answers

`lib/api/respond.ts`:

- `noStoreJson(body, status?)`: a JSON answer nothing keeps (`private, no-store`): a person's own data, a refusal, a failure.
- `signedOut()`: 401 `{ message: 'Not authenticated' }`, for a handler that needs a sign-in. One whose page draws a signed-out state answers 200 with it instead.
- `NO_STORE` (headers) and `PRIVATE_NO_STORE` (the value): for an answer that is not JSON, or a file that chooses between two lifetimes.

A few handlers send a plain `no-store` (the repository fetch, the pulse, Skills' public reads): that is their own header, not this one. Personal routes under `/api/me/<section>` go through `lib/personal/route.ts`, which is built on both files.

Browser reads stay route handlers and writes stay what they are: a page that read the session itself could not be cached.
