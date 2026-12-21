import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import RootError from './error';
import GlobalError from './global-error';

vi.mock('./globals.css', () => ({}));
vi.mock('@/components/layout/header/header', () => ({ Header: () => <header data-header /> }));

const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

describe('the site-wide error pages', () => {
  it('draw the header above the site\'s "try again" where no nearer boundary caught the error', () => {
    const html = renderToStaticMarkup(<RootError error={new Error('down')} reset={() => {}} />);
    expect(html.indexOf('data-header')).toBeLessThan(html.indexOf('This page did not load'));
    expect(textOf(html)).toBe(
      'This page did not load We could not read it just now. Try again in a minute. Try again Back to GitRanks',
    );
  });

  it('bring their own document when the root layout itself failed', () => {
    const html = renderToStaticMarkup(<GlobalError error={new Error('down')} reset={() => {}} />);
    expect(html).toMatch(/^<html lang="en"><head><title>This page did not load \| GitRanks<\/title>/);
    expect(html).toContain('href="/"');
    expect(textOf(html)).toContain('This page did not load We could not read it just now.');
  });
});
