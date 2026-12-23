# Who is signed in, and what a route handler answers

`lib/auth/` holds the sign-in's callbacks, providers and the readers of the session; `auth.ts` and `auth.config.ts` stay at the root, where the framework expects them. Where sign-ins are stored, and what a first one starts, is the workspace's (`lib/workspace/`).

## Who is asking

| Where | Ask | From |
| --- | --- | --- |
| A page, a server action, a server read | `viewerLogin()`, `viewerEmail()`, read once per request | `lib/auth/viewer.ts` |
| A route handler under `auth()` | `viewerOf(req)`; its request is an `AuthRequest` | `lib/auth/route-viewer.ts` |
| Code that already holds the session, because it needs more of it than the login | `viewerOf({ auth: session })` | `lib/auth/route-viewer.ts` |
| The proxy, or a handler that must not renew the session cookie | `sessionTokenOf(req)`, then its login only without `error` | `lib/auth/session-token.ts` |
| The browser, before the session is read | `hasSessionHint(document.cookie)`: a hint, never a proof | `lib/auth/session-hint.ts` |

- A session that carries `error` needs a new sign-in: it is signed out for every read and write. `viewerLogin` and `viewerOf` hold that rule, so a handler never reads `req.auth?.user.githubLogin` itself. `req.auth` is read directly only for something `viewerOf` does not give (the email, the user id, how they signed in), after `viewerOf` gave a login. `api/profile/[login]` alone reads the session and its `error` itself, because it answers an expired sign-in in words of its own.
- A token sign-in that ended does not show in the session. The two handlers that start a fetch on the person's own token (`api/profile/[login]`, `api/repo/[owner]/[name]/pull`) ask the sign-in store first, `tokenSignInEnded` in `lib/auth/http-adapter.ts`: once per press, never on a page view or for a light sign-in. Only its clear yes is answered 409 with `signInExpired` (not 401: the person is signed in), which opens the "Sign in again" window; a store that fails or is late is not known, and the fetch goes on. The person stays signed in either way.
- A press that waits for a sign-in goes on by itself only after a finished one: `startDealSignIn` (`components/shared/refresh/`) keeps a mark in the tab and returns to the same page with `?signed-in=<the mark's time>`, and `useDealFollowUp` goes on only when the address and the mark agree, then takes the parameter off. A sign-in given up at GitHub leaves the mark without the address, and the person may still be signed in, so the session alone proves nothing.
- The person is always the session's, never one named in the request. A login in a query never says who is asking: it is the profile on screen, which a handler compares with the session's login before it answers with anything personal, or it keys the browser's copy of an answer (the rank card). Keep that comparison.
- No type is imported from a route handler's file: a shared one goes to `lib/`.

## What a handler answers

`lib/api/respond.ts`:

- `noStoreJson(body, status?)`: a JSON answer sent as `private, no-store`: a person's own data, a refusal, a failure.
- `signedOut()`: 401 `{ message: 'Not authenticated' }`, for a handler that needs a sign-in. One whose page draws a signed-out state answers 200 with it instead.
- `refusedStatus(status)`: the status to pass on when the API refused the site's own call. Its 401 becomes a 502, so the page can read a 401 as "no one is signed in" and offer the sign-in.
- `NO_STORE` (headers) and `PRIVATE_NO_STORE` (the value): for an answer that is not JSON, or a file that chooses between two lifetimes.

A few handlers send a plain `no-store` (the repository fetch, the pulse, Skills' public reads): that is their own header, not this one. Build's and Interviews' routes under `/api/me` go through `lib/personal/route.ts`, which is built on both files; the others call them directly.

To a request with a session cookie the proxy sends its own `private, no-cache` in place of the handler's header, except for the addresses with a line of their own in `lib/routing/response-policy.ts` (the rank card). The handler's header is what a request without one gets, so it still has to be right.

Browser reads stay route handlers and writes stay what they are: a page that read the session itself could not be cached.
