import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { nebulaOrg } from '../__fixtures__/org';
import { LayoutLeftColumn } from './layout-left-column';

const text = (githubCreatedAt: string | null) =>
  renderToStaticMarkup(<LayoutLeftColumn org={{ ...nebulaOrg, githubCreatedAt }}>{null}</LayoutLeftColumn>).replace(
    /<[^>]+>/g,
    '|',
  );

describe('LayoutLeftColumn (organization) dates', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-17T12:00:00Z') });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the profile age', () => {
    expect(text('2016-04-02T12:00:00Z')).toContain('Profile age: over 10 years');
  });

  it('leaves out a creation date the API does not know, never showing the epoch', () => {
    expect(text(null)).toContain('Updated');
    expect(text(null)).not.toContain('Profile age');
    expect(text(null)).not.toContain('57 years');
  });
});
