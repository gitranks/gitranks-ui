import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { LangListWithSources } from './lang-list-with-sources';

const render = (sources: { name: string; stargazerCount: number; percentage: number }[]) =>
  renderToStaticMarkup(
    <LangListWithSources login="octocat" languages={[{ name: 'TypeScript', color: '#3178c6', sources }] as never} />,
  );

describe('LangListWithSources', () => {
  it('opens the repositories of a language from a button, so the keyboard can reach it', () => {
    expect(render([{ name: 'repo', stargazerCount: 10, percentage: 0.5 }])).toMatch(
      /<button[^>]*type="button"[^>]*>TypeScript<\/button>/,
    );
  });

  it('keeps a language without repositories as plain text', () => {
    const html = render([]);

    expect(html).toContain('<span>TypeScript</span>');
    expect(html).not.toContain('<button');
  });
});
