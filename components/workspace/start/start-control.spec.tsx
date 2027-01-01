import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }) }));
vi.mock('@/lib/workspace/issue/issue-actions', () => ({ startIssue: vi.fn(), skipIssue: vi.fn() }));
vi.mock('@/lib/workspace/start/start-page.actions', () => ({ readStartPageAttempt: vi.fn() }));

const { StartControl } = await import('./start-control');
const { startControlOf } = await import('@/lib/workspace/issue/issue-row');

const REF = { repo: 'acme/widgets', issue: 42 };
const noop = () => {};

describe('the Start control', () => {
  it('has four rows, by the agents connected now', () => {
    expect(startControlOf(REF, { hosted: true, own: false })).toEqual({ kind: 'hosted', label: 'Start' });
    expect(startControlOf(REF, { hosted: false, own: true })).toEqual({
      kind: 'link',
      label: 'Start',
      href: '/my/start/acme/widgets/42',
    });
    expect(startControlOf(REF, { hosted: true, own: true })).toEqual({
      kind: 'menu',
      label: 'Start',
      ownHref: '/my/start/acme/widgets/42',
    });
    // Nothing connected now: the Start page, whose first step connects the own agent.
    expect(startControlOf(REF, { hosted: false, own: false })).toEqual({
      kind: 'link',
      label: 'Start',
      href: '/my/start/acme/widgets/42',
    });
  });

  const render = (
    control: ReturnType<typeof startControlOf>,
    props: { primary?: boolean; sending?: boolean; disabled?: boolean } = {},
  ) => renderToStaticMarkup(<StartControl control={control} onHosted={noop} label="acme/widgets #42" {...props} />);

  it('is the primary button on the first row only, outline on every other', () => {
    const hosted = startControlOf(REF, { hosted: true, own: false });
    expect(render(hosted, { primary: true })).toContain('bg-primary');
    expect(render(hosted)).not.toContain('bg-primary text-primary-foreground');
    expect(render(hosted)).toContain('border');
    const link = startControlOf(REF, { hosted: false, own: true });
    const primaryLink = render(link, { primary: true });
    expect(primaryLink).toContain('href="/my/start/acme/widgets/42"');
    expect(primaryLink).toContain('bg-primary');
  });

  it('says Starting… and is off while its start is sent; off while another row sends one', () => {
    const hosted = startControlOf(REF, { hosted: true, own: false });
    // Its own start: off for a second press but still focusable (`aria-disabled`, not `disabled`).
    const sending = render(hosted, { sending: true });
    expect(sending).toMatch(/<button[^>]*aria-disabled="true"[^>]*>Starting…/);
    expect(sending).not.toContain('disabled=""');
    const menu = startControlOf(REF, { hosted: true, own: true });
    expect(render(menu, { disabled: true })).toMatch(/<button[^>]*disabled=""/);
    // A link is drawn as an inert button while another row's start is sent.
    const link = startControlOf(REF, { hosted: false, own: true });
    const html = render(link, { disabled: true });
    expect(html).not.toContain('href=');
    expect(html).toContain('disabled=""');
  });

  it('names the issue for a screen reader, and draws the chevron for the two ways', () => {
    const menu = render(startControlOf(REF, { hosted: true, own: true }));
    expect(menu).toContain('<span class="sr-only"> <!-- -->acme/widgets #42</span>'.replace('<!-- -->', ''));
    expect(menu).toContain('data-start-control="menu"');
    expect(menu).toContain('aria-haspopup="menu"');
  });
});
