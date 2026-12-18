// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { CourseColumns } from './course-columns';
import { courseCards } from '@/lib/learn/__fixtures__/course';

const page = (html: string) => {
  const root = document.createElement('div');
  root.innerHTML = html;
  return root;
};

const topics = { kind: 'TOPIC' as const, title: 'Topics', sub: 'In any language.', courses: courseCards.slice(0, 5) };

describe('the course columns', () => {
  it('links the courses left out of a column to their section of All courses', () => {
    const root = page(renderToStaticMarkup(<CourseColumns sections={[{ ...topics, more: 19 }]} />));
    const more = root.querySelector('[data-course-column-more]');
    expect(more?.getAttribute('href')).toBe('/learn/courses#topics');
    expect(more?.textContent).toBe('19 more topics →');
    expect(root.querySelectorAll('[data-course-column="TOPIC"] li')).toHaveLength(5);
  });

  it('has no such link when nothing is left out, or on the landing, which says nothing about the rest', () => {
    expect(
      page(renderToStaticMarkup(<CourseColumns sections={[{ ...topics, more: 0 }]} />)).querySelector(
        '[data-course-column-more]',
      ),
    ).toBeNull();
    expect(
      page(renderToStaticMarkup(<CourseColumns sections={[topics]} full />)).querySelector('[data-course-column-more]'),
    ).toBeNull();
  });
});
