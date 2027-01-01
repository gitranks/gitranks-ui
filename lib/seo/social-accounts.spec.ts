import { describe, expect, it } from 'vitest';

import { SITE_SAME_AS, SITE_SOCIAL_LINKS } from './site';
import { BLUESKY_ACCOUNT_ID, blueskyPostUrl, blueskyProfileUrl, FEDIVERSE_CREATOR } from './social-accounts';

const ID = 'did:plc:abcdefghijklmnopqrstuvwx';
const byHandle = (handle: string) => `https://bsky.app/profile/${handle}/post/3lxyz2abc`;

describe('the Bluesky account', () => {
  it('is linked by its permanent id when that is known, by its handle when not', () => {
    expect(blueskyProfileUrl(ID)).toBe(`https://bsky.app/profile/${ID}`);
    expect(blueskyProfileUrl(null)).toBe('https://bsky.app/profile/gitranks.bsky.social');
  });

  it('has one address in the footer and in the structured data', () => {
    expect(SITE_SOCIAL_LINKS.bluesky).toBe(blueskyProfileUrl());
    expect(SITE_SAME_AS).toContain(blueskyProfileUrl());
  });

  it('holds a permanent id or nothing, never a handle', () => {
    expect(BLUESKY_ACCOUNT_ID ?? ID).toMatch(/^did:plc:[a-z2-7]{24}$/);
  });
});

describe('a Bluesky post', () => {
  it('is linked by the account’s id and its own id, whatever name the stored address holds', () => {
    for (const name of ['gitranks.bsky.social', 'gitranks.com', ID]) {
      expect(blueskyPostUrl(byHandle(name), ID)).toBe(`https://bsky.app/profile/${ID}/post/3lxyz2abc`);
    }
  });

  it('keeps the stored address while the account’s id is not known', () => {
    expect(blueskyPostUrl(byHandle('gitranks.bsky.social'), null)).toBe(byHandle('gitranks.bsky.social'));
  });

  it('keeps an address of another shape', () => {
    for (const url of ['https://bsky.app/profile/gitranks.bsky.social', 'https://example.com/profile/a/post/b', '']) {
      expect(blueskyPostUrl(url, ID)).toBe(url);
    }
  });
});

describe('the Mastodon account', () => {
  it('is the same in the tag and in the footer', () => {
    const [, name, host] = FEDIVERSE_CREATOR.split('@');
    expect(SITE_SOCIAL_LINKS.mastodon).toBe(`https://${host}/@${name}`);
  });
});
