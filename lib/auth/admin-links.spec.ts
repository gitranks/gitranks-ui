import { describe, expect, it } from 'vitest';

import { showsAdminLinks } from './admin-links';

describe('showsAdminLinks', () => {
  it('shows the admin links only to the admin login, in any case', () => {
    expect(showsAdminLinks('maslianok')).toBe(true);
    expect(showsAdminLinks('Maslianok')).toBe(true);
    expect(showsAdminLinks('octocat')).toBe(false);
    expect(showsAdminLinks(undefined)).toBe(false);
  });
});
