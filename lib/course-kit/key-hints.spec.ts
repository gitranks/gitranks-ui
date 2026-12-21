// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

import { isRealKey, keyHintsOf } from './key-hints';

describe('the rule for key hints', () => {
  it('shows them for a mouse or a trackpad, or once a key is pressed; not for touch alone', () => {
    expect(keyHintsOf({ finePointer: true, keyPressed: false })).toBe(true);
    expect(keyHintsOf({ finePointer: false, keyPressed: true })).toBe(true);
    expect(keyHintsOf({ finePointer: false, keyPressed: false })).toBe(false);
  });

  it("counts a keyboard's key, not a phone's on-screen one or a key typed into a field", () => {
    const body = document.body;
    const input = document.createElement('input');
    const editable = document.createElement('div');
    editable.setAttribute('contenteditable', 'true');
    const inEditable = document.createElement('span');
    editable.append(inEditable);
    expect(isRealKey({ isTrusted: true, key: 'Enter', target: body })).toBe(true);
    expect(isRealKey({ isTrusted: true, key: '1', target: null })).toBe(true);
    expect(isRealKey({ isTrusted: false, key: 'Enter', target: body })).toBe(false);
    expect(isRealKey({ isTrusted: true, key: 'Unidentified', target: body })).toBe(false);
    expect(isRealKey({ isTrusted: true, key: '', target: body })).toBe(false);
    expect(isRealKey({ isTrusted: true, key: 'a', target: input })).toBe(false);
    expect(isRealKey({ isTrusted: true, key: 'a', target: inEditable })).toBe(false);
  });
});
