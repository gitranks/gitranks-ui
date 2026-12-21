import { describe, expect, it } from 'vitest';

import { followOf, usedByRouteQuery, usedByShownAfter } from './used-by-list';
import { dependentRows, fivePackages, threePackages } from '@/components/dependents/dependents.fixtures';

describe('the list', () => {
  it('reads more from the route handler, the filter and the toggle in its query', () => {
    expect(usedByRouteQuery(0, null, false)).toBe('');
    expect(usedByRouteQuery(25, { registry: 'npm', name: '@nebula/ui' }, true)).toBe(
      '?offset=25&package=%40nebula%2Fui&archived=0',
    );
    expect(usedByRouteQuery(0, { registry: 'pypi', name: 'nebula-ui' }, false)).toBe(
      '?package=nebula-ui&registry=pypi',
    );
  });

  it('follows the package the list is cut to, else the most used, else all of four or more', () => {
    const names = fivePackages.items;
    expect(followOf('nebula/ui', names, 5, 'npm/@nebula/cli')).toEqual({
      packages: [{ registry: 'npm', name: '@nebula/cli' }],
      label: '@nebula/cli',
    });
    expect(followOf('nebula/ui', threePackages.items, 3, null).label).toBe('@nebula/ui');
    expect(followOf('nebula/ui', names, 5, null)).toEqual({
      packages: names.map(({ name }) => ({ registry: 'npm', name })),
      label: 'nebula/ui packages',
    });
  });
});

describe('Show more', () => {
  const page = (from: number, count: number, total = 231) => ({
    total,
    archived: 0,
    items: Array.from({ length: count }, (_, i) => ({ ...dependentRows[0], nameWithOwner: `o/r${from + i}` })),
  });

  it('reads on a page size past the last read, even when a page held fewer rows', () => {
    // Rows of removed accounts are left out but counted: 23 rows in the first page of 25.
    const first = usedByShownAfter(null, page(0, 23), 0, null, false);
    expect(first.nextOffset).toBe(25);
    expect(first.more).toBe(false);

    const full = usedByShownAfter(null, page(0, 25), 0, null, false);
    expect(full).toMatchObject({ nextOffset: 25, more: true });
    const second = usedByShownAfter(full, page(25, 25), 25, null, false);
    expect(second).toMatchObject({ nextOffset: 50, more: true });
    expect(second.items).toHaveLength(50);
  });

  it('hides the button once the next read would start past the total, and adds no row twice', () => {
    const full = usedByShownAfter(null, page(0, 25, 50), 0, null, false);
    const last = usedByShownAfter(full, { ...page(24, 25, 50) }, 25, null, false);

    expect(last.more).toBe(false);
    expect(last.items).toHaveLength(49);
    expect(new Set(last.items.map(({ nameWithOwner }) => nameWithOwner)).size).toBe(49);
  });

  it('stops at offset 5000, the furthest page the API serves', () => {
    const atLimit = usedByShownAfter(null, page(4975, 25, 9000), 4975, null, false);
    expect(atLimit).toMatchObject({ nextOffset: 5000, more: true });
    const past = usedByShownAfter(null, page(5000, 25, 9000), 5000, null, false);
    expect(past).toMatchObject({ nextOffset: 5025, more: false });
  });

  it('starts over on a new filter', () => {
    const full = usedByShownAfter(null, page(0, 25), 0, null, false);
    expect(usedByShownAfter(full, page(100, 3, 3), 0, '@nebula/tokens', true)).toMatchObject({
      pkg: '@nebula/tokens',
      hideArchived: true,
      nextOffset: 25,
      more: false,
    });
  });
});
