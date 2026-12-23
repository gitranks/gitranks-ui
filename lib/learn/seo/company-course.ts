import { RESULT_TITLE_MAX, resultTitleOf } from '@/lib/seo/result-title';

/*
 * A company's own course and its lessons in a results page: the course is about one company's interviews, so its title
 * and its lessons' say so in the words people search for. Pure.
 */

/** The company a course is about ("Interviewing at Northwind"): its name; null for any other course. */
export const courseCompanyNameOf = (
  course: { kind?: string; name?: string | null } | null | undefined,
): string | null =>
  course?.kind === 'COMPANY' ? (/^Interviewing at (.+)$/.exec(course.name?.trim() ?? '')?.[1] ?? null) : null;

/** The course's title: "Interviewing at Northwind: lessons for each interview round"; as much of it as fits. */
export function companyCourseTitleOf(name: string): string | { absolute: string } {
  const ending = [': lessons for each interview round', ': interview lessons'].find(
    (words) => name.length + words.length <= RESULT_TITLE_MAX,
  );
  return resultTitleOf(`${name}${ending ?? ''}`);
}

/** A lesson's title: with "Northwind interview" after it where it fits and does not say the company already. */
export function companyLessonTitleOf(title: string, company: string): string | { absolute: string } {
  const ending = ` · ${company} interview`;
  const says = title.toLowerCase().includes(company.toLowerCase());
  return says || title.length + ending.length > RESULT_TITLE_MAX ? title : resultTitleOf(`${title}${ending}`);
}
