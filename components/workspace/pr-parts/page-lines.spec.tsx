import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { PullRequestBox } from './pr-box';
import { PR_NOW, prLinks, prOnlyYouPage, prPage, prStages } from '@/lib/workspace/__fixtures__/pull-request';
import type { PullRequestPage } from '@/lib/workspace/pull-request/pull-request-page.types';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));

/** The lines the page adds to the box from the attempt's own read: why a change waits, and what to know before a press. */

const box = (page: PullRequestPage, props: Partial<Parameters<typeof PullRequestBox>[0]> = {}): ReactNode => (
  <PullRequestBox page={page} now={PR_NOW} links={prLinks} {...props} />
);
const draw = (...args: Parameters<typeof box>) => renderToStaticMarkup(box(...args));
const warnings = {
  retry: { text: '@ada may be working on this issue.' },
  retryReplies: { text: 'acme refused them.', link: { label: 'Request access', url: 'https://github.com/settings/x' } },
};
/** The text of what describes the button of this label. */
const describing = (html: string, label: string) => {
  const id = new RegExp(`<button[^>]*aria-describedby="([^"]+)"[^>]*>${label}`).exec(html)?.[1];
  return id
    ? html
        .slice(html.indexOf(`id="${id}"`))
        .split('</p>')[0]
        .replace(/<[^>]+>/g, '')
    : null;
};
const noop = () => {};

describe('what to know before a press', () => {
  const stopped = prPage({ box: 'STOPPED', number: null });

  it('warns under "Try again" that somebody else may be on the issue, only while that button is there', () => {
    const html = draw(stopped, { onRetry: noop, warnings });
    expect(describing(html, 'Try again')).toContain(warnings.retry.text);
    expect(html.indexOf('Try again')).toBeLessThan(html.indexOf(warnings.retry.text));
    expect(html).not.toContain(warnings.retryReplies.text);
    expect(draw(stopped, { warnings })).not.toContain('data-press-warning');
    expect(draw(stopped, { onRetry: noop })).not.toContain('data-press-warning');
  });

  it('warns under the replies that did not post, and under nothing else only the person can do', () => {
    const html = draw(prOnlyYouPage('replies_failed'), { onOnlyYou: noop, warnings });
    expect(describing(html, 'Try again')).toContain(warnings.retryReplies.text);
    expect(describing(html, 'Post them')).toBeNull();
    expect(html).toContain('href="https://github.com/settings/x"');
    expect(draw(prOnlyYouPage('dco'), { onOnlyYou: noop, warnings })).not.toContain('data-press-warning');
  });
});

describe('why a change waits for the person', () => {
  const reason = 'You stopped autopilot from sending this one.';

  it('stands in the box that asks to send it, not over a send that came back', () => {
    expect(draw(prStages.approve, { reason })).toContain(`${reason} Nothing has reached GitHub yet`);
    const bounced = { kind: 'bounced' as const, text: 'The fork could not be made.' };
    expect(draw(prStages.approve, { reason, ending: bounced })).not.toContain(reason);
    expect(draw(prStages.open, { reason })).not.toContain(reason);
  });
});
