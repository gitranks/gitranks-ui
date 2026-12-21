// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

vi.mock('next-auth/react', () => ({ signIn: vi.fn() }));
vi.mock('@/lib/learn/course.actions', () => ({ sendLearnCourseFeedbackAction: vi.fn() }));
vi.mock('@/lib/auth/session-hint', () => ({ hasSessionHint: () => true }));
vi.mock('@/components/build/doors-gate', () => ({
  CourseBuildDoor: ({ course }: { course: string }) => <p data-line={course} />,
  GoFurtherDoor: ({ course, parts }: { course: string; parts: { next: { name: string } | null } }) => (
    <p data-further={course}>{parts.next?.name}</p>
  ),
}));

const { CourseWithBuild } = await import('./course-with-build');
const { algorithmsCourse, doneMine, otherCourses } = await import('@/lib/learn/__fixtures__/course');

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

it("draws Build's line in the course's head, and its rows in the last box of a finished course", async () => {
  window.matchMedia = (() => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  vi.stubGlobal('fetch', async (url: string) =>
    Response.json(url.endsWith('/real-world') ? {} : { course: doneMine, checkFirst: false }),
  );
  const host = document.createElement('div');
  const root = createRoot(host);
  await act(async () => root.render(<CourseWithBuild course={algorithmsCourse} others={otherCourses} />));
  expect(host.querySelector('header [data-line="algorithms"]')).not.toBeNull();
  expect(host.querySelector('[data-course-boxes] [data-further="algorithms"]')?.textContent).toBe(
    algorithmsCourse.next?.name,
  );
  act(() => root.unmount());
  vi.unstubAllGlobals();
});
