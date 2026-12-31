# The proxy

`proxy.ts` answers every request the matcher lets through. It holds no path and no header: what an address answers is declared as rules, by the domain that owns the address.

| Part | Where |
| --- | --- |
| The rule and answer types, `rule`, `markdownCopy`, the evaluator `routeStateOf` | `lib/proxy/rules.ts` |
| `respond` and `askedWithout` (the only places that build a rewrite or a redirect), `withPolicy` | `lib/proxy/respond.ts` |
| What a request's cookies say of a session | `lib/proxy/session.ts` |
| A domain's section: the addresses it owns and its rules | `lib/<domain>/proxy-rules.ts` |
| The global rules, and the section of the pages of no product (repositories, profiles, admin) | `lib/routing/proxy-rules.ts` |
| The list of sections | `lib/routing/proxy-sections.ts` |
| `Cache-Control` and the session hint of a page that is let through, one line per kind of page | `lib/routing/response-policy.ts` |
| The pages drawn once for several visitors, and what each may see of an address's query | `lib/routing/shared-pages.ts` |
| `config.matcher` | `proxy.ts` (Next reads it as a literal) |

`lib/proxy` imports no domain. Contribute and the workspace have a section each, since `lib/workspace` may not import `lib/contribute`; a fair-use message's answer page is the workspace's, though its address is under Contribute's.

## How a request is answered

1. The global rules, in order: old builder links, a package's scope spelled `%40`, addresses that can name nothing.
2. The rules of the one section that owns the address, in order. A rule that answers `page` lets the next one run, and the headers those answers carry add up. The first other answer is the response, given before Auth.js runs.
3. A page drawn once for several visitors, or a `gone` notice at its address, asked for with a query it does not read: the server asks itself for the same page without it (`askedWithout`) and passes the answer on. Next writes the address asked for into the page and sends that page to everyone who asks for the path while it is drawn, so one visitor's query must be gone before. The second request goes through these steps from the start. A site started as `localhost`, as `next dev` is, skips this step. The browser's address stays as it was: a script reads its `utm_*` or `t` there.
4. For a page: Auth.js for a visitor with a session cookie, then the response policy. A route shown as a page (`cache: 'session'`) gets the policy alone, never Auth.js, which would turn the rewrite into an external one.

## Adding or changing an answer

- A new gate is one entry in its section's `rules`: `match` (what the address names; no reads), `ask` (the API), `after` (the answer that needs no read). `ask` never rejects: the gate module catches its failed read and decides whether it fails open or closed.
- A gate whose page streams belongs here, not in the page: `notFound()` after the shell is sent is a 200.
- An address of a rule's shape that can name nothing answers `{ invalid: … }` from `match`, so nothing is asked.
- `missing` and `moved` are `private, no-store`. Set `store: true` only when the answer is the same for everyone.
- `owns` is the domain's own path predicate, in every spelling it accepts. No address is owned by two sections: `lib/routing/proxy-sections.spec.ts` checks it over the golden corpus.
- A new page that is drawn while the site runs and is the same for several visitors is a line in `lib/routing/shared-pages.ts`, with the names it reads from `searchParams`; a page that starts to read one adds the name there, or never sees it. `pnpm build` fails on a page that is missing, and on a route whose query the list would take by mistake.
- A page with its own `Cache-Control` is a line in `lib/routing/response-policy.ts`.
- A rule's cases go in its section's spec, `lib/<domain>/proxy-rules.spec.ts`, which asks that section alone (`__fixtures__/proxy-answers.ts`) and mocks only the gates that section asks. `lib/proxy/respond.spec.ts` covers what each kind of answer is as a response, `lib/routing/response-policy.spec.ts` a passing page's headers. `proxy.spec.ts` keeps what only the whole proxy shows: when Auth.js runs, and the matcher.
- `proxy.golden.spec.ts` pins the whole answer of each row in `__fixtures__/proxy-golden.ts`. A new rule adds rows; an existing row changes only with a change in behaviour that is meant, named in the PR.
