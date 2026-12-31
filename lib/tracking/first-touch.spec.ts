import { describe, expect, it } from 'vitest';

import {
  answeredTouchOf,
  firstTouchCookieOf,
  firstTouchCookieOptions,
  type KeptTouch,
  keepsNoFirstTouch,
  keptTouchOf,
  replacesTouch,
} from './first-touch';

const NOW = new Date('2026-12-30T10:00:00.000Z');
const kept = (strength: 1 | 2 | 3): KeptTouch => ({
  touch: { referrerHost: 'a.example', landedAt: NOW.toISOString() },
  strength,
});

describe('answeredTouchOf', () => {
  it('keeps the answered fields and the time', () => {
    const touch = { tag: 'aB3_x-9Z', path: '/', extra: 'x', source: 7 };
    expect(answeredTouchOf({ strength: 3, touch }, NOW)).toEqual({
      touch: { tag: 'aB3_x-9Z', path: '/', landedAt: NOW.toISOString() },
      strength: 3,
    });
  });
  it('a page alone is no touch', () => {
    expect(answeredTouchOf({ strength: 1, touch: { path: '/' } }, NOW)).toBeNull();
    expect(answeredTouchOf({ strength: 1, touch: {} }, NOW)).toBeNull();
  });
  it.each([null, { logged: true }, { strength: 4, touch: {} }, { strength: 1 }, 'x'])('%j is no answer', (answer) =>
    expect(answeredTouchOf(answer, NOW)).toBe('unanswered'),
  );
});

describe('the cookie', () => {
  it('reads back as it was written', () => {
    expect(keptTouchOf(firstTouchCookieOf(kept(2)))).toEqual(kept(2));
  });
  it.each([
    undefined,
    '',
    '{',
    'null',
    '{"strength":3,"landedAt":"2026-12-30T10:00:00.000Z"}',
    '{"strength":9,"tag":"7k2x","landedAt":"2026-12-30T10:00:00.000Z"}',
    '{"strength":3,"tag":"7k2x","landedAt":"soon"}',
  ])('%j holds no touch', (cookie) => expect(keptTouchOf(cookie)).toBeNull());
  it('lasts 30 days, for the server alone', () => {
    expect(firstTouchCookieOptions(true)).toEqual({
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 2_592_000,
    });
  });
});

it('a stored touch gives way only to a stronger one', () => {
  const table = [1, 2, 3].map((stored) => [1, 2, 3].map((next) => replacesTouch(kept(stored as 1), kept(next as 1))));
  expect(table).toEqual([
    [false, true, true],
    [false, false, true],
    [false, false, false],
  ]);
  expect(replacesTouch(null, kept(1))).toBe(true);
});

it('keepsNoFirstTouch: a privacy signal anywhere, and anyone in Europe or in a country nobody named', () => {
  const at = (headers: Record<string, string>) => keepsNoFirstTouch(new Headers(headers));
  expect(at({ 'cf-ipcountry': 'US' })).toBe(false);
  expect(at({ 'cf-ipcountry': 'US', dnt: '0' })).toBe(false);
  expect(at({ 'cf-ipcountry': 'US', 'sec-gpc': '1' })).toBe(true);
  expect(at({ 'cf-ipcountry': 'US', dnt: '1' })).toBe(true);
  for (const country of ['DE', 'NO', 'CH', 'GB', 'XX', 'T1'])
    expect(at({ 'cf-ipcountry': country }), country).toBe(true);
  expect(at({})).toBe(true);
});
