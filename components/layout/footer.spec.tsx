import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Footer } from './footer';

describe('Footer', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('links the weekly email for whom it is offered to, and otherwise not at all', () => {
    const link = () => renderToStaticMarkup(<Footer />).match(/<li[^>]*><a [^>]*href="\/newsletter"/)?.[0];
    expect(link()).toBeUndefined();
    vi.stubEnv('NEXT_PUBLIC_NEWSLETTER', 'signed_in');
    expect(link()).toContain('hidden [html[data-has-session]_&amp;]:list-item');
    vi.stubEnv('NEXT_PUBLIC_NEWSLETTER', 'all');
    expect(link()).toBeDefined();
    expect(link()).not.toContain('hidden');
  });

  it('links the package rankings, right after the repository rankings, in the HTML every visitor is served', () => {
    const html = renderToStaticMarkup(<Footer />);
    const labels = [...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(([, href, label]) => [
      label,
      href,
    ]);
    const repos = labels.findIndex(([label]) => label === 'Repository Rankings');

    expect(repos).toBeGreaterThanOrEqual(0);
    expect(labels[repos + 1]).toEqual(['Package Rankings', '/packages/npm/downloads/1']);
  });
});
