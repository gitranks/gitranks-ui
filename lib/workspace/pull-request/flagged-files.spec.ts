import { describe, expect, it } from 'vitest';

import {
  changeWithoutOf,
  fileAnchorOf,
  flaggedFilesOf,
  flaggedStatusOf,
  flaggedWhyOf,
  kindsPhraseOf,
  noticeHeadOf,
  sizeOf,
} from './flagged-files';
import { prFlagged, prFlaggedLockfile } from '@/lib/workspace/__fixtures__/pull-request';

describe('flaggedFilesOf', () => {
  it('reads the files and the paths left out, and skips what it does not know', () => {
    expect(
      flaggedFilesOf({
        flaggedFiles: [
          { path: 'uv.lock', kind: 'lockfile', added: 10, removed: 0, bytes: null },
          { path: 'a.bin', kind: 'something_new', added: 0, removed: 0, bytes: 1 },
          { path: '', kind: 'binary' },
        ],
        leftOut: ['uv.lock', 3],
      }),
    ).toEqual({
      files: [{ path: 'uv.lock', kind: 'lockfile', added: 10, removed: 0, bytes: null }],
      leftOut: ['uv.lock'],
    });
  });

  it('is null for an answer without the files', () => {
    expect(flaggedFilesOf(null)).toBeNull();
    expect(flaggedFilesOf({ attemptId: 'a' })).toBeNull();
  });
});

describe('the words', () => {
  it('says what to check in a lockfile from its lines removed', () => {
    expect(flaggedWhyOf({ kind: 'lockfile', removed: 0 })).toContain('no other package changed');
    expect(flaggedWhyOf({ kind: 'lockfile', removed: 380 })).toMatch(/^380 lines were removed, so other packages/);
    expect(flaggedWhyOf({ kind: 'lockfile', removed: 1 })).toMatch(/^1 line was removed/);
  });

  it('heads the notice in the singular or with the count', () => {
    expect(noticeHeadOf(1).title).toBe('Look at this file before you send');
    expect(noticeHeadOf(3).title).toBe('Look at these 3 files before you send');
  });

  it('names sizes and kinds as people read them', () => {
    expect(sizeOf(49152)).toBe('48 KB');
    expect(sizeOf(1_258_291)).toBe('1.2 MB');
    expect(sizeOf(512)).toBe('512 bytes');
    expect(kindsPhraseOf(prFlagged.files)).toBe('a lockfile, a CI file and a binary file');
    expect(kindsPhraseOf([{ kind: 'binary' }, { kind: 'binary' }])).toBe('2 binary files');
  });

  it('makes an id from any path', () => {
    expect(fileAnchorOf('.circleci/config.yml')).toBe('file-.circleci-config.yml');
  });
});

describe("the card's status", () => {
  it('asks to look before sending', () => {
    expect(flaggedStatusOf(prFlaggedLockfile, false)).toBe(
      'Nothing has reached GitHub yet. This change touches a lockfile: look at it under The change before you send.',
    );
  });

  it('says autopilot held it, and what was left out', () => {
    expect(flaggedStatusOf({ ...prFlagged, leftOut: ['package-lock.json'] }, true)).toBe(
      'Autopilot didn’t send this one. It changes a CI file and a binary file, and autopilot leaves those to you. You left out package-lock.json. Look at the rest under The change, then send it or send it back.',
    );
    expect(flaggedStatusOf(prFlaggedLockfile, true)).toBe(
      'Autopilot didn’t send this one. It changes a lockfile, and autopilot leaves those to you. Look at it under The change, then send it or send it back.',
    );
  });

  it('asks nothing more once every file to look at is left out', () => {
    expect(flaggedStatusOf({ ...prFlaggedLockfile, leftOut: ['package-lock.json'] }, false)).toBe(
      'Nothing has reached GitHub yet. You left out package-lock.json.',
    );
  });

  it('is null with no file to look at', () => {
    expect(flaggedStatusOf({ files: [], leftOut: [] }, true)).toBeNull();
    expect(flaggedStatusOf(null, false)).toBeNull();
  });
});

describe('changeWithoutOf', () => {
  it('takes the files left out off the counts', () => {
    const change = { summary: null, files: 5, added: 33, removed: 5 };
    expect(changeWithoutOf(change, { ...prFlagged, leftOut: ['package-lock.json', 'docs/tooltip.png'] })).toEqual({
      summary: null,
      files: 3,
      added: 32,
      removed: 4,
    });
    expect(changeWithoutOf(change, prFlagged)).toBe(change);
  });
});
