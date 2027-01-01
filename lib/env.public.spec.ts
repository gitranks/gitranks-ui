import { readFileSync } from 'node:fs';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { holdLine } from '../scripts/say-content-hold.mjs';
import { contentHeld, HELD_SWITCHES, newsletterAudience, visitReportsOn } from './env.public';

afterEach(() => vi.unstubAllEnvs());

it.each([
  [undefined, false],
  ['', false],
  ['visit', false],
  ['other', false],
  ['actions', false],
  ['visits', true],
  [' other , visits ', true],
])('NEXT_PUBLIC_VISIT_REPORTS=%j turns visits on: %s', (value, on) => {
  vi.stubEnv('NEXT_PUBLIC_VISIT_REPORTS', value);
  expect(visitReportsOn('visits')).toBe(on);
});

it.each([
  ['actions', false],
  ['visits', false],
  ['visits,actions', true],
  ['actions, visits', true],
])('NEXT_PUBLIC_VISIT_REPORTS=%j turns actions on, never without visits: %s', (value, on) => {
  vi.stubEnv('NEXT_PUBLIC_VISIT_REPORTS', value);
  expect(visitReportsOn('actions')).toBe(on);
});

describe('CONTENT_ENGINE_HOLD', () => {
  it.each([
    [undefined, undefined, false],
    ['', '', false],
    ['on', undefined, true],
    // What the build wrote into the pages' script, as a browser knows it.
    [undefined, 'on', true],
    ['off', undefined, true],
    ['false', undefined, true],
    [' ', undefined, true],
  ])('CONTENT_ENGINE_HOLD=%j, and %j at the build, holds: %s', (value, built, held) => {
    vi.stubEnv('CONTENT_ENGINE_HOLD', value);
    vi.stubEnv('NEXT_PUBLIC_CONTENT_ENGINE_HOLD', built);
    vi.stubEnv('NEXT_PUBLIC_VISIT_REPORTS', 'visits,actions');
    vi.stubEnv('NEXT_PUBLIC_NEWSLETTER', 'all');
    expect(contentHeld()).toBe(held);
    expect(newsletterAudience()).toBe(held ? 'off' : 'all');
    expect(visitReportsOn('visits')).toBe(!held);
    expect(visitReportsOn('actions')).toBe(!held);
  });

  it('says one line in the build log, loud for a value that is not "on"', () => {
    expect(holdLine(undefined)).toBeNull();
    expect(holdLine('')).toBeNull();
    expect(holdLine('on')).toMatch(/^content-hold: on, .*NEXT_PUBLIC_VISIT_REPORTS/);
    expect(holdLine('off')).toMatch(/^!+ CONTENT_ENGINE_HOLD IS SET, BUT NOT TO "on": IT HOLDS ALL THE SAME/);
    for (const value of ['on', 'off']) expect(holdLine(value)).not.toContain('\n');
    expect(JSON.parse(readFileSync('package.json', 'utf8')).scripts.build).toContain(
      'node scripts/say-content-hold.mjs',
    );
  });

  /** Never held: live before the hold came, or no switch. A new switch goes on `HELD_SWITCHES`, not here. */
  const NEVER_HELD = [
    'AUTH_GITHUB_BASIC_ID',
    'JWT_SIGNING_KEY',
    'JWT_SIGNING_KEY_FILE',
    'JWT_SIGNING_KID',
    'JWT_SIGNING_KID_FILE',
    'NEXT_PUBLIC_URI',
    'URI_AUTH',
    // A key, read only where visits are reported, which is held.
    'OWN_BROWSER_KEY',
    'CONTENT_ENGINE_HOLD',
    'NEXT_PUBLIC_CONTENT_ENGINE_HOLD',
  ];
  const MODULES = ['lib/env.ts', 'lib/env.public.ts'].map((path) => readFileSync(path, 'utf8')).join('\n');

  it('knows every variable of the two modules: held, or never', () => {
    const read = new Set([...MODULES.matchAll(/process\.env\.([A-Z]\w*)/g)].map(([, name]) => name));
    const known: string[] = [...HELD_SWITCHES, ...NEVER_HELD];
    expect([...read].filter((name) => !known.includes(name))).toEqual([]);
    expect(HELD_SWITCHES.filter((name) => NEVER_HELD.includes(name))).toEqual([]);
  });

  it('is asked wherever a held switch is read', () => {
    for (const name of HELD_SWITCHES) {
      const reads = MODULES.split(`process.env.${name}`).length - 1;
      expect(MODULES.split(`unlessHeld('${name}', process.env.${name})`).length - 1, name).toBe(reads);
    }
  });

  it('knows every variable the deploy passes, and is passed itself, to the build and to the running site', () => {
    const workflow = readFileSync('.github/workflows/hz-deploy.yml', 'utf8');
    const passed = new Set([...workflow.matchAll(/\bvars\.([A-Z]\w*)/g)].map(([, name]) => name));
    const SETTINGS = [
      'AUTH_GITHUB_ID',
      'AUTH_GITHUB_BASIC_ID',
      'AUTH_GITHUB_CONTRIBUTE_ID',
      'AUTH_URL',
      'HZ_HOST_A',
      'HZ_KNOWN_HOSTS',
      'NEXT_PUBLIC_URI',
      'CONTENT_ENGINE_HOLD',
    ];
    const known: string[] = [...HELD_SWITCHES, ...SETTINGS];
    expect([...passed].filter((name) => !known.includes(name))).toEqual([]);
    expect(workflow).toMatch(/^ {12}CONTENT_ENGINE_HOLD=\$\{\{ vars\.CONTENT_ENGINE_HOLD \}\}$/m);
    expect(workflow).toMatch(/^ {10}CONTENT_ENGINE_HOLD: \$\{\{ vars\.CONTENT_ENGINE_HOLD \}\}$/m);
    expect(workflow).toMatch(/^\s*optional="[^"]*\bCONTENT_ENGINE_HOLD\b[^"]*"$/m);
  });
});
