import { afterEach, expect, it, vi } from 'vitest';

import { visitReportsOn } from './env.public';

afterEach(() => vi.unstubAllEnvs());

it.each([
  [undefined, false],
  ['', false],
  ['visit', false],
  ['other', false],
  ['visits', true],
  [' other , visits ', true],
])('NEXT_PUBLIC_VISIT_REPORTS=%j turns visits on: %s', (value, on) => {
  vi.stubEnv('NEXT_PUBLIC_VISIT_REPORTS', value);
  expect(visitReportsOn('visits')).toBe(on);
});
