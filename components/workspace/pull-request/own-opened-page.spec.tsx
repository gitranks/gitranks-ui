import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { OwnOpenedPage } from './own-opened-page';
import { pullRequest } from '@/lib/workspace/__fixtures__/contribute-attempts';

type Props = Parameters<typeof OwnOpenedPage>[0];
const draw = (waits: Props['waits'], over: Partial<Props> = {}) =>
  renderToStaticMarkup(
    <OwnOpenedPage
      repo="acme/widgets"
      issue={42}
      title="Skip empty names"
      pullRequest={pullRequest({ number: 51, url: 'https://github.com/acme/widgets/pull/51' })}
      waits={waits}
      now={new Date('2026-10-28T12:00:00.000Z')}
      {...over}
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

  it('says where it stands when nothing waits', () => {
    const html = draw(null);
    expect(html).toContain('Pull request open · waiting for a maintainer');
    expect(html).not.toContain('Say to your agent');
  });

  it('says that what it needs could not be read, never that nobody waits for the person', () => {
    const html = draw(null, { complete: false });
    expect(html).toContain('>Pull request open</h2>');
    expect(html).toContain('We could not read what it needs just now.');
    expect(html).not.toContain('waiting for a maintainer');
    expect(html).toContain('See it on GitHub');
  });

  it('says a maintainer stopped the work, and an end over a need read a moment too late', () => {
    const waits = { needs: 'A check fails', say: 'resolve my pull requests' };
    const stopped = draw(waits, { stopped: true });
    expect(stopped).toContain('>GitRanks work stopped</h2>');
    expect(stopped).toContain('A maintainer asked GitRanks to stop work on it');
    expect(stopped).not.toMatch(/Say to your agent|goes on in your agent/);
    const merged = pullRequest({ state: 'MERGED', mergedAt: '2026-10-27T12:00:00.000Z' });
    const html = draw(waits, { pullRequest: merged, complete: false });
    expect(html).toContain('>Merged on ');
    expect(html).not.toMatch(/Say to your agent|could not read/);
  });
});
