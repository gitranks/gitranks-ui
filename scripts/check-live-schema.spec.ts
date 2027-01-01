// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { generateKeyPairSync } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { buildSchema, graphqlSync } from 'graphql';
import jwt from 'jsonwebtoken';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { ATTEMPTS, operationFiles, run, SWITCHED } from './check-live-schema.mjs';

const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
const KEY = privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
const FILES: Record<string, string> = { '/s/key': `${KEY}\n`, '/s/kid': 'gitranks-ui-1\n', '/s/empty': '\n' };
const DEPLOY = {
  URI_GITRANKS: 'https://api.test',
  JWT_SIGNING_KEY_FILE: '/s/key',
  JWT_SIGNING_KID_FILE: '/s/kid',
  CF_BUILD_BYPASS_TOKEN: 'bypass-value',
};

const root = mkdtempSync(join(tmpdir(), 'live-schema-'));
mkdirSync(join(root, 'lib/a/graphql'), { recursive: true });
mkdirSync(join(root, 'graphql'));
writeFileSync(
  join(root, 'lib/a/graphql/a.gql'),
  'query RepoStars($id: ID!) {\n  repo(id: $id, old: 1) {\n    stars\n  }\n}\n',
);
writeFileSync(join(root, 'graphql/b.gql'), 'query RepoName {\n  repo(id: "1") {\n    name\n  }\n}\n');
writeFileSync(join(root, 'graphql/b.ts'), 'nothing');
afterAll(() => rmSync(root, { recursive: true, force: true }));

const API = 'type Query { repo(id: ID!, old: Int @deprecated): Repo } type Repo { name: String stars: Int }';
/** An API of a schema, answering what it is asked. */
const answering = (sdl: string) =>
  vi.fn(async (_url: string, init: { body: string }) =>
    Response.json(graphqlSync({ schema: buildSchema(sdl), source: JSON.parse(init.body).query })),
  );

const said: string[] = [];
const waits: number[] = [];
beforeEach(() => {
  said.length = 0;
  waits.length = 0;
});
const check = (fetch: unknown, env: Record<string, string | undefined> = DEPLOY, from = root) =>
  run({
    env,
    root: from,
    fetch: fetch as typeof globalThis.fetch,
    wait: async (ms: number) => void waits.push(ms),
    read: (path: string) => {
      if (!(path in FILES)) throw new Error(`ENOENT ${path}`);
      return FILES[path];
    },
    say: (line: string) => said.push(line),
    fail: (line: string) => said.push(line),
  });

describe('check-live-schema', () => {
  it('passes when every operation fits, a deprecated argument among them', async () => {
    const api = answering(API);
    expect(await check(api)).toBe(0);
    expect(said).toEqual(['check-live-schema: 2 .gql files fit the running API']);
    expect(api).toHaveBeenCalledTimes(1);
  });

  it('asks as the server signs its calls, for the schema alone', async () => {
    const api = answering(API);
    await check(api);
    const [url, init] = api.mock.calls[0] as unknown as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(url).toBe('https://api.test/graphql');
    expect(init.redirect).toBe('error');
    expect(Object.keys(JSON.parse(init.body as string)).sort()).toEqual(['operationName', 'query']);
    expect(headers['x-gitranks-build']).toBe('bypass-value');
    const token = jwt.verify(headers.Authorization.replace('Bearer ', ''), publicKey, {
      algorithms: ['ES256'],
      complete: true,
    });
    const claims = token.payload as jwt.JwtPayload;
    expect(token.header.kid).toBe('gitranks-ui-1');
    expect(claims).toMatchObject({ surface: 'schema', iss: 'gitranks-ui', aud: 'gitranks' });
    expect((claims.exp ?? 0) - (claims.iat ?? 0)).toBeLessThanOrEqual(300);
  });

  it('stops the build at a field the API does not have, naming the file, the line, the operation and the field', async () => {
    expect(await check(answering(API.replace(' stars: Int', '')))).toBe(1);
    expect(said).toEqual([
      'check-live-schema: lib/a/graphql/a.gql:3, RepoStars: Cannot query field "stars" on type "Repo".',
      'check-live-schema: 1 problem: the running API does not serve what the site asks',
    ]);
  });

  it("does not print the running API's own names: no suggestion", async () => {
    expect(await check(answering(API.replace('stars: Int', 'starsUnreleased: Int')))).toBe(1);
    expect(said[0]).toBe(
      'check-live-schema: lib/a/graphql/a.gql:3, RepoStars: Cannot query field "stars" on type "Repo".',
    );
    expect(said.join()).not.toContain('Unreleased');
  });

  it('skips and says so in a build that names no key, and asks nothing', async () => {
    const api = answering(API);
    expect(await check(api, { URI_GITRANKS: 'https://api.test' })).toBe(0);
    expect(said).toEqual([
      'check-live-schema: skipped, not a deploy build: no operation was checked against the running API',
    ]);
    expect(api).not.toHaveBeenCalled();
  });

  it.each([
    ['one file named without the other', { JWT_SIGNING_KID_FILE: undefined }, 'JWT_SIGNING_KID_FILE is not set'],
    [
      'a file that is not there',
      { JWT_SIGNING_KEY_FILE: '/s/none' },
      'the file JWT_SIGNING_KEY_FILE names cannot be read',
    ],
    ['an empty file', { JWT_SIGNING_KID_FILE: '/s/empty' }, 'the file JWT_SIGNING_KID_FILE names is empty'],
    [
      'a value that is no key',
      { JWT_SIGNING_KEY_FILE: '/s/kid' },
      'the request could not be signed with the values given',
    ],
    ['no API address', { URI_GITRANKS: undefined }, 'URI_GITRANKS is not set'],
  ])('stops a deploy build with %s, and asks nothing', async (_name, env, reason) => {
    const api = answering(API);
    expect(await check(api, { ...DEPLOY, ...env })).toBe(2);
    expect(said).toEqual([
      `check-live-schema: could not read the running API's schema: ${reason}. No operation was checked.`,
    ]);
    expect(api).not.toHaveBeenCalled();
  });

  const refused = { errors: [{ message: 'no', extensions: { code: 'BAD', validationErrorCode: 'NOT_ALLOWED' } }] };
  it.each([
    ['refuses', () => Response.json(refused, { status: 400 }), 'the API answered 400 with no schema (NOT_ALLOWED)'],
    [
      'answers a page',
      () => new Response('<html>at https://api.test', { status: 403 }),
      'the API answered 403, not JSON',
    ],
    [
      'answers an odd code',
      () => Response.json({ errors: [{ extensions: { code: 'at https://api.test' } }] }),
      'the API answered 200 with no schema',
    ],
    [
      'answers half a schema',
      () => Response.json({ data: { __schema: { types: [] } } }),
      'the API answered a schema that does not build',
    ],
  ])('says it could not read the schema when the API %s, once, and stops the build', async (_name, answer, reason) => {
    const api = vi.fn(async () => answer());
    expect(await check(api)).toBe(2);
    expect(said).toEqual([
      `check-live-schema: could not read the running API's schema: ${reason}. No operation was checked.`,
    ]);
    expect(api).toHaveBeenCalledTimes(1);
  });

  it.each([429, 500, 502, 503, 504, 522])('asks again after a %i, and after a dropped connection', async (status) => {
    const api = answering(API)
      .mockResolvedValueOnce(new Response('', { status }))
      .mockRejectedValueOnce(new TypeError('fetch failed'));
    expect(await check(api)).toBe(0);
    expect(waits).toEqual([1000, 2000]);
  });

  it('gives up on a gateway answer that stays, and stops the build', async () => {
    const api = vi.fn(async () => {
      if (api.mock.calls.length > ATTEMPTS) throw new Error('asked without end');
      return new Response('', { status: 502 });
    });
    expect(await check(api)).toBe(2);
    expect(api).toHaveBeenCalledTimes(ATTEMPTS);
    expect(said[0]).toContain('the API answered 502, not JSON');
  });

  it('gives each attempt a limited time', async () => {
    const api = answering(API);
    await check(api);
    expect((api.mock.calls[0] as unknown as [string, RequestInit])[1].signal).toBeInstanceOf(AbortSignal);
  });

  it.each([
    [
      'the network fails',
      Object.assign(new TypeError('fetch failed'), { cause: { code: 'ENOTFOUND', message: 'getaddrinfo api.test' } }),
      'the API did not answer (ENOTFOUND)',
    ],
    ['it hangs', new DOMException('late', 'TimeoutError'), 'the API did not answer in time'],
  ])('gives up when %s each time, says so with no address, and stops the build', async (_name, error, reason) => {
    const api = vi.fn(async () => Promise.reject(error));
    expect(await check(api)).toBe(2);
    expect(api).toHaveBeenCalledTimes(ATTEMPTS);
    expect(said).toEqual([
      `check-live-schema: could not read the running API's schema: ${reason}. No operation was checked.`,
    ]);
  });

  it('never prints the key, a token or the address', async () => {
    for (const api of [answering(API), answering('type Query { a: Int }'), vi.fn(async () => new Response('x'))]) {
      await check(api);
    }
    expect(said.join('\n')).not.toMatch(new RegExp(`${KEY.slice(0, 12)}|eyJ|api\\.test|bypass-value`));
  });

  it('does not pass with nothing to check', async () => {
    const empty = join(root, 'graphql/none');
    mkdirSync(empty, { recursive: true });
    expect(await check(answering(API), DEPLOY, empty)).toBe(1);
    expect(said).toEqual(['check-live-schema: found no .gql file: nothing was checked']);
  });

  describe('with features behind a switch', () => {
    // The newsletter in a file with a live operation, the findings in a file of their own.
    const site = join(root, 'switched');
    mkdirSync(join(site, 'lib/a/graphql'), { recursive: true });
    writeFileSync(
      join(site, 'lib/a/graphql/a.gql'),
      'query NewsletterState {\n  newsletterState\n}\n\nquery RepoStars {\n  repo(id: "1") {\n    stars\n  }\n}\n',
    );
    writeFileSync(
      join(site, 'lib/a/graphql/b.gql'),
      'query FindingsPage {\n  page {\n    ...FindingsPageFields\n  }\n}\n\nfragment FindingsPageFields on Page {\n  title\n}\n',
    );

    const NEWSLETTER_OFF =
      'check-live-schema: not checked, NEXT_PUBLIC_NEWSLETTER is not set and no page asks them: NewsletterState';
    const FINDINGS_OFF =
      'check-live-schema: not checked, FINDINGS_PAGES is not set and no page asks them: FindingsPage, FindingsPageFields';
    const problems = (count: number) =>
      `check-live-schema: ${count} problem${count > 1 ? 's' : ''}: the running API does not serve what the site asks`;

    it.each<[string, Record<string, string>]>([
      ['unset', {}],
      ['empty, as a deploy passes a variable that is not set', { NEXT_PUBLIC_NEWSLETTER: '', FINDINGS_PAGES: ' ' }],
    ])('passes with both %s, on an API that knows neither, and names what it left out', async (_name, env) => {
      expect(await check(answering(API), { ...DEPLOY, ...env }, site)).toBe(0);
      expect(said).toEqual([NEWSLETTER_OFF, FINDINGS_OFF, 'check-live-schema: 1 .gql files fit the running API']);
    });

    it('checks the newsletter once its switch is set, and stops the build at a field the API does not have', async () => {
      expect(await check(answering(API), { ...DEPLOY, NEXT_PUBLIC_NEWSLETTER: 'signed_in' }, site)).toBe(1);
      expect(said).toEqual([
        FINDINGS_OFF,
        'check-live-schema: lib/a/graphql/a.gql:2, NewsletterState: Cannot query field "newsletterState" on type "Query".',
        problems(1),
      ]);
    });

    it('checks the findings once their switch is set, and stops the build at a field the API does not have', async () => {
      expect(await check(answering(API), { ...DEPLOY, FINDINGS_PAGES: 'pages' }, site)).toBe(1);
      expect(said).toEqual([
        NEWSLETTER_OFF,
        'check-live-schema: lib/a/graphql/b.gql:2, FindingsPage: Cannot query field "page" on type "Query".',
        'check-live-schema: lib/a/graphql/b.gql:7, FindingsPageFields: Unknown type "Page".',
        problems(2),
      ]);
    });

    it('passes with both set once the API serves them', async () => {
      const api = `${API.replace('Query {', 'Query { newsletterState: String page: Page')} type Page { title: String }`;
      const on = { ...DEPLOY, NEXT_PUBLIC_NEWSLETTER: 'all', FINDINGS_PAGES: 'pages,lists' };
      expect(await check(answering(api), on, site)).toBe(0);
      expect(said).toEqual(['check-live-schema: 2 .gql files fit the running API']);
    });

    it('leaves both out while CONTENT_ENGINE_HOLD is set, whatever their switches say', async () => {
      const held = { ...DEPLOY, NEXT_PUBLIC_NEWSLETTER: 'all', FINDINGS_PAGES: 'pages', CONTENT_ENGINE_HOLD: 'on' };
      expect(await check(answering(API), held, site)).toBe(0);
      expect(said).toEqual([
        NEWSLETTER_OFF.replace('not set', 'held by CONTENT_ENGINE_HOLD'),
        FINDINGS_OFF.replace('not set', 'held by CONTENT_ENGINE_HOLD'),
        'check-live-schema: 1 .gql files fit the running API',
      ]);
    });

    it('still stops at a live operation, by its line, in a file it left something out of', async () => {
      expect(await check(answering(API.replace(' stars: Int', '')), DEPLOY, site)).toBe(1);
      expect(said).toEqual([
        NEWSLETTER_OFF,
        FINDINGS_OFF,
        'check-live-schema: lib/a/graphql/a.gql:7, RepoStars: Cannot query field "stars" on type "Repo".',
        problems(1),
      ]);
    });

    it('is given each switch by the image build and by the deploy, before the build runs', () => {
      const dockerfile = readFileSync('Dockerfile', 'utf8').replaceAll('\r\n', '\n');
      const workflow = readFileSync('.github/workflows/hz-deploy.yml', 'utf8');
      for (const name of [...Object.keys(SWITCHED), 'CONTENT_ENGINE_HOLD']) {
        const given = dockerfile.indexOf(`ARG ${name}\nENV ${name}=$${name}\n`);
        expect(given, name).toBeGreaterThan(-1);
        expect(given, name).toBeLessThan(dockerfile.indexOf('    pnpm build'));
        expect(workflow).toContain(`            ${name}=\${{ vars.${name} }}`);
      }
    });
  });

  it("finds this repository's operations", () => {
    const paths = Object.keys(operationFiles(process.cwd()));
    expect(paths.length).toBeGreaterThan(30);
    expect(paths.every((path) => /^(?:graphql|lib)\/.*\.gql$/.test(path))).toBe(true);
  });

  it('ends the process with its result', () => {
    const script = join(process.cwd(), 'scripts/check-live-schema.mjs');
    const exitOf = (env: Record<string, string>) =>
      spawnSync(process.execPath, [script], {
        env: { ...process.env, JWT_SIGNING_KEY_FILE: '', JWT_SIGNING_KID_FILE: '', ...env },
      }).status;
    expect(exitOf({})).toBe(0);
    expect(exitOf({ JWT_SIGNING_KEY_FILE: join(root, 'none'), JWT_SIGNING_KID_FILE: join(root, 'none') })).toBe(2);
  });

  it('is asked for by the image build, which mounts every secret', () => {
    const dockerfile = readFileSync('Dockerfile', 'utf8');
    const given = {
      uri_gitranks: 'URI_GITRANKS="$(cat /run/secrets/uri_gitranks)"',
      cf_build_bypass_token: 'CF_BUILD_BYPASS_TOKEN="$(cat /run/secrets/cf_build_bypass_token)"',
      jwt_signing_key: 'JWT_SIGNING_KEY_FILE=/run/secrets/jwt_signing_key',
      jwt_signing_kid: 'JWT_SIGNING_KID_FILE=/run/secrets/jwt_signing_kid',
    };
    for (const [id, assigned] of Object.entries(given)) {
      expect(dockerfile).toContain(`--mount=type=secret,id=${id},required=true`);
      expect(dockerfile).toContain(` ${assigned} `);
      // Named nowhere else: no ARG or ENV of it, on one line or several.
      expect(dockerfile.match(new RegExp(`\\b${assigned.split('=')[0]}\\b`, 'g'))).toHaveLength(1);
    }
    // The build signs with the key alone: it is never given the shared secret.
    expect(dockerfile.toLowerCase()).not.toContain('internal_jwt_secret');
    expect(JSON.parse(readFileSync('package.json', 'utf8')).scripts.build).toMatch(
      /^node scripts\/check-live-schema\.mjs && /,
    );
  });
});
