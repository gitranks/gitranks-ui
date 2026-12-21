import { LessonStubScreen } from '@/components/learn/front/lesson-stub';

/** An unknown or hidden lesson, or a login with no public pass on it: a real 404 that says so, naming nothing. */
export default function LessonNotFound() {
  return <LessonStubScreen visibility="MISSING" />;
}
