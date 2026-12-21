import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';

vi.mock('next-auth/react', () => ({ signIn: vi.fn() }));
vi.mock('@/lib/learn/course.actions', () => ({ sendLearnCourseFeedbackAction: vi.fn() }));

const { CourseWithBuild } = await import('./course-with-build');
const { CourseLive } = await import('@/components/learn/course/course-live');
const { algorithmsCourse, otherCourses } = await import('@/lib/learn/__fixtures__/course');

it("is served as the course's page without the doors, with the real gate in its places", () => {
  const props = { course: algorithmsCourse, others: otherCourses };
  expect(renderToStaticMarkup(<CourseWithBuild {...props} />)).toBe(renderToStaticMarkup(<CourseLive {...props} />));
});
