// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('./lesson-live', () => ({
  LessonLive: ({ more, footer }: { more: ReactNode; footer: ReactNode }) => (
    <div>
      {more}
      {footer}
    </div>
  ),
}));

const { LessonScreen } = await import('./lesson-screen');
const { setGroup, setLesson } = await import('@/lib/learn/__fixtures__/lesson-page');
const { learnLessonJsonLd } = await import('@/lib/learn/seo/lesson');

const page = { lesson: setLesson, examples: [], questionCodes: [], group: setGroup };

const drawn = (legalNotice?: string, company?: { href: string; words: string }) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(<LessonScreen page={page} legalNotice={legalNotice} company={company} />);
  return host;
};

describe("a lesson's screen", () => {
  it('carries its structured data: the lesson and its breadcrumbs', () => {
    const scripts = [...drawn().querySelectorAll('script[type="application/ld+json"]')];
    expect(scripts.map((script) => JSON.parse(script.innerHTML))).toEqual(learnLessonJsonLd(setLesson));
  });

  it('links its Markdown version in the footer', () => {
    const link = [...drawn().querySelectorAll('a')].find((a) => a.textContent === 'Markdown version');
    expect(link?.getAttribute('href')).toBe('/learn/lessons/find-duplicates-with-a-set.md');
  });

  it('links the company whose own course it is of, and nothing for any other course', () => {
    const company = { href: '/interviews/northwind', words: 'Northwind interview process' };
    const link = drawn(undefined, company).querySelector('[data-lesson-company] a');
    expect(link?.getAttribute('href')).toBe('/interviews/northwind');
    expect(link?.textContent).toBe('Northwind interview process');
    expect(drawn().querySelector('[data-lesson-company]')).toBeNull();
  });

  it("carries the notice of the course's company under the footer's line, and none for any other course", () => {
    const notice = 'Northwind is a trademark of Northwind.';
    expect(drawn(notice).querySelector('[data-lesson-footer] + [data-legal-notice]')?.textContent).toBe(notice);
    expect(drawn().querySelector('[data-legal-notice]')).toBeNull();
  });
});
