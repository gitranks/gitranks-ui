import { afterEach, expect, it, vi } from 'vitest';

import { visitReportsOn } from './env.public';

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
