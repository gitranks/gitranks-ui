// Before a deploy's image is built, every `.gql` operation is held against the schema the API answers with at that
// moment. `check-graphql.mjs` holds them against the committed snapshot, which can be ahead of the API that runs: an
// operation that asks it for a field it does not have fails here, not on a page.
//
// It runs first in `pnpm build`. A deploy build names two files, `JWT_SIGNING_KEY_FILE` and `JWT_SIGNING_KID_FILE`, that
// hold what the request is signed with; `next build` reads the same two (`lib/service-token.ts`), and neither value is
// ever in the environment.
// Any other build (a local one, a check on a pull request) names neither: the check says it was skipped and passes.
//
// What only a switched-off feature asks is left out and named in the log (`SWITCHED`): no page asks it, and the API may
// not serve it yet. The deploy that turns the switch on checks it.
//
// In a deploy build both outcomes that are not a pass stop the build, and the log says which it was:
// - an operation does not fit the schema: exit 1, with the file, line, operation and field;
// - the schema could not be read, so nothing was checked: exit 2, with why.
import { createPrivateKey } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { assertValidSchema, buildClientSchema, getIntrospectionQuery, parse } from 'graphql';
import jwt from 'jsonwebtoken';

import { contentHeld } from '../lib/env.public.ts';
import { operationProblems } from './check-graphql.mjs';
import { filesUnder } from './check-prerender-reads.mjs';

/**
 * The features behind a switch, each with the names of the operations and fragments nothing else uses. By name, never by
 * folder: one that is not here is always checked. The build has to be given the switch (`Dockerfile`, the deploy's
 * `build-args`): one it is not given reads as off here.
 */
export const SWITCHED = {
  NEXT_PUBLIC_NEWSLETTER: ['NewsletterState', 'NewsletterSubscribe', 'NewsletterUnsubscribe'],
  FINDINGS_PAGES: [
    'FindingsAddress',
    'FindingsDraftThere',
    'FindingsPage',
    'FindingsDraft',
    'FindingsList',
    'FindingsListItemFields',
    'FindingsPageFields',
    'FindingsPictureFields',
  ],
};

/** The attempts at the schema: a passing gateway answer or a dropped connection must not stop a deploy. */
export const ATTEMPTS = 4;
const RETRY_BASE_MS = 1_000;
const ATTEMPT_TIMEOUT_MS = 20_000;
/** What a gateway answers when the API behind it is late, busy or gone for a moment. */
const isPassing = (status) => status === 429 || status >= 500;

/** Thrown when the schema could not be read. Its message is printed: it never carries an address, a token or a body. */
export class SchemaUnread extends Error {}

/** What the request is signed with, read from the files a deploy build names; null when it names neither. */
export function signerOf(env, read = (path) => readFileSync(path, 'utf8')) {
  const names = ['JWT_SIGNING_KEY_FILE', 'JWT_SIGNING_KID_FILE'];
  if (names.every((name) => !env[name])) return null;
  const [key, kid] = names.map((name) => {
    if (!env[name]) throw new SchemaUnread(`${name} is not set`);
    let value;
    try {
      value = read(env[name]).trim();
    } catch {
      throw new SchemaUnread(`the file ${name} names cannot be read`);
    }
    if (!value) throw new SchemaUnread(`the file ${name} names is empty`);
    return value;
  });
  return { key, kid };
}

/** The request's token, shaped as `lib/service-token.ts` shapes the server's own. */
export function tokenOf({ key, kid }) {
  try {
    const privateKey = createPrivateKey({ key: Buffer.from(key, 'base64'), format: 'der', type: 'pkcs8' });
    return jwt.sign({ surface: 'schema', iss: 'gitranks-ui', aud: 'gitranks' }, privateKey, {
      algorithm: 'ES256',
      keyid: kid,
      expiresIn: 300,
    });
  } catch {
    // The library's message is not passed on: it could quote the value.
    throw new SchemaUnread('the request could not be signed with the values given');
  }
}

/** Every argument and input field, the deprecated ones among them: an operation may still send one. */
const QUERY = getIntrospectionQuery({ descriptions: false, inputValueDeprecation: true });

/** A code an answer or a network error carries, when it is shaped like one: nothing else of either is printed. */
const codeOf = (value) => (typeof value === 'string' && /^[A-Z][A-Z0-9_]{1,49}$/.test(value) ? ` (${value})` : '');

/** The API's schema as it runs now. Throws `SchemaUnread` with the reason when it cannot be read. */
export async function liveSchema({ base, token, bypass, fetch = globalThis.fetch, wait = sleep }) {
  if (!base) throw new SchemaUnread('URI_GITRANKS is not set');
  for (let attempt = 1; ; attempt += 1) {
    const last = attempt === ATTEMPTS;
    let answer;
    let body;
    try {
      answer = await fetch(`${base}/graphql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(bypass ? { 'x-gitranks-build': bypass } : {}),
        },
        body: JSON.stringify({ query: QUERY, operationName: 'IntrospectionQuery' }),
        redirect: 'error',
        signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
      });
      if (last || !isPassing(answer.status)) body = await answer.text();
    } catch (error) {
      if (last) {
        const reason = error?.name === 'TimeoutError' ? ' in time' : codeOf(error?.cause?.code ?? error?.code);
        throw new SchemaUnread(`the API did not answer${reason}`);
      }
    }
    if (body !== undefined) return schemaOf(answer.status, body);
    await wait(RETRY_BASE_MS * 2 ** (attempt - 1));
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function schemaOf(status, text) {
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new SchemaUnread(`the API answered ${status}, not JSON`);
  }
  if (status !== 200 || !body?.data?.__schema) {
    const extensions = body?.errors?.[0]?.extensions;
    throw new SchemaUnread(
      `the API answered ${status} with no schema${codeOf(extensions?.validationErrorCode ?? extensions?.code)}`,
    );
  }
  try {
    const schema = buildClientSchema(body.data);
    assertValidSchema(schema);
    return schema;
  } catch {
    throw new SchemaUnread('the API answered a schema that does not build');
  }
}

/** The site's `.gql` files as `{ [path]: text }`, read from the folders: an image is built with no git to ask. */
export function operationFiles(root) {
  const paths = ['graphql', 'lib'].flatMap((dir) => filesUnder(root, dir)).filter((path) => path.endsWith('.gql'));
  return Object.fromEntries(paths.map((path) => [path, readFileSync(join(root, path), 'utf8')]));
}

/**
 * The files without what the features that are off ask, and the names left out, by switch. What is left out turns to
 * spaces, so every other line keeps its number; a file with nothing else goes. Any value counts as on, also one the site
 * does not know: then the more is checked. While `CONTENT_ENGINE_HOLD` is set, all of them are off.
 */
export function withoutSwitchedOff(files, env) {
  const held = contentHeld(env);
  const switchOf = new Map();
  for (const [name, asked] of Object.entries(SWITCHED)) {
    if (held || !env[name]?.trim()) for (const one of asked) switchOf.set(one, name);
  }
  const kept = {};
  const skipped = {};
  for (const [path, text] of Object.entries(files)) {
    let definitions;
    try {
      ({ definitions } = parse(text));
    } catch {
      // The check itself says what is wrong with the file.
      kept[path] = text;
      continue;
    }
    const out = definitions.filter(({ name }) => switchOf.has(name?.value));
    for (const { name } of out) {
      const by = switchOf.get(name.value);
      skipped[by] ??= [];
      skipped[by].push(name.value);
    }
    if (out.length && out.length === definitions.length) continue;
    kept[path] = out.reduce(
      (rest, { loc: { start, end } }) =>
        `${rest.slice(0, start)}${rest.slice(start, end).replace(/[^\n]/g, ' ')}${rest.slice(end)}`,
      text,
    );
  }
  return { kept, skipped };
}

/** Runs the check; the exit code. */
export async function run({ env, root, fetch, wait, read, say = console.log, fail = console.error }) {
  try {
    const signer = signerOf(env, read);
    if (!signer) {
      say('check-live-schema: skipped, not a deploy build: no operation was checked against the running API');
      return 0;
    }
    const found = operationFiles(root);
    if (!Object.keys(found).length) {
      fail('check-live-schema: found no .gql file: nothing was checked');
      return 1;
    }
    const { kept: files, skipped } = withoutSwitchedOff(found, env);
    for (const [name, asked] of Object.entries(skipped)) {
      const why = env[name]?.trim() ? 'held by CONTENT_ENGINE_HOLD' : 'not set';
      say(`check-live-schema: not checked, ${name} is ${why} and no page asks them: ${asked.join(', ')}`);
    }
    const schema = await liveSchema({
      base: env.URI_GITRANKS,
      token: tokenOf(signer),
      bypass: env.CF_BUILD_BYPASS_TOKEN,
      fetch,
      wait,
    });
    // A suggestion names a field of the running API that the committed snapshot may not have: it is not printed.
    const problems = operationProblems(files, schema).map((problem) => problem.replace(/ Did you mean .*$/s, ''));
    for (const problem of problems) fail(`check-live-schema: ${problem}`);
    if (problems.length) {
      fail(`check-live-schema: ${problems.length} problem${problems.length > 1 ? 's' : ''}: the running API does not serve what the site asks`);
      return 1;
    }
    say(`check-live-schema: ${Object.keys(files).length} .gql files fit the running API`);
    return 0;
  } catch (error) {
    if (!(error instanceof SchemaUnread)) throw error;
    fail(`check-live-schema: could not read the running API's schema: ${error.message}. No operation was checked.`);
    return 2;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(await run({ env: process.env, root: fileURLToPath(new URL('..', import.meta.url)) }));
}
