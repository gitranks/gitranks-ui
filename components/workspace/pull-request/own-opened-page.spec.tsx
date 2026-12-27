import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { OwnOpenedPage } from './own-opened-page';
import { pullRequest } from '@/lib/workspace/__fixtures__/contribute-attempts';

const draw = (waits: Parameters<typeof OwnOpenedPage>[0]['waits']) =>
  renderToStaticMarkup(
    <OwnOpenedPage
      repo="acme/widgets"
      issue={42}
      title="Skip empty names"
      pullRequest={pullRequest({ number: 51, url: 'https://github.com/acme/widgets/pull/51' })}
      waits={waits}
      now={new Date('2026-10-28T12:00:00.000Z')}
    />,
  );

describe("the page of a pull request the person's own agent opened", () => {
  it('says what it needs, the sentence for the agent and GitHub, and has nothing to press', () => {
    const html = draw({ needs: 'A check fails', say: 'resolve my pull requests' });
    expect(html).toContain('>A check fails</h2>');
    expect(html).toContain('Say to your agent: resolve my pull requests');
    expect(html).toContain('href="https://github.com/acme/widgets/pull/51"');
    expect(html).toContain('href="/my/pull-requests"');
    expect(html).not.toContain('<button');
  });

  it('says where it stands when nothing waits, or what waits was not read', () => {
    const html = draw(null);
    expect(html).toContain('Pull request open · waiting for a maintainer');
    expect(html).not.toContain('Say to your agent');
  });
});
