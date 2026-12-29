import { expect, test } from 'vitest';

import { decodeRouteSegment } from './decode-route-segment';

test('decodes a segment, and answers null for one that does not decode', () => {
  expect(decodeRouteSegment('Germany')).toBe('Germany');
  expect(decodeRouteSegment('C%23')).toBe('C#');
  expect(decodeRouteSegment('Visual%20Basic%20.NET')).toBe('Visual Basic .NET');
  expect(decodeRouteSegment('C%C3%B4te%20d%27Ivoire')).toBe("Côte d'Ivoire");
  expect(decodeRouteSegment('%25')).toBe('%');
  expect(decodeRouteSegment('%')).toBeNull();
  expect(decodeRouteSegment('Germany%')).toBeNull();
  expect(decodeRouteSegment('%FF')).toBeNull();
  expect(decodeRouteSegment('%E0%A4%A')).toBeNull();
});
