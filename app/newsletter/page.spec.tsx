import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/components/layout/header/header', () => ({ Header: () => null }));
vi.mock('@/components/newsletter/newsletter-form', () => ({
  NewsletterForm: ({ source, page }: { source: string; page?: boolean }) => (
    <form data-source={source} data-page={page} />
  ),
}));
vi.mock('next/navigation', async (original) => ({
  ...(await original<object>()),
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

const { default: NewsletterPage } = await import('./page');

afterEach(() => vi.unstubAllEnvs());

describe('/newsletter', () => {
  it('is no page while the email is not offered', () => {
    expect(() => renderToStaticMarkup(<NewsletterPage />)).toThrow('NEXT_NOT_FOUND');
  });

  it('says what the email is, over its form', () => {
    vi.stubEnv('NEXT_PUBLIC_NEWSLETTER', 'signed_in');
    const html = renderToStaticMarkup(<NewsletterPage />);
    expect(html).toContain('Every Tuesday');
    expect(html).toContain('data-source="newsletter_page" data-page="true"');
  });
});
