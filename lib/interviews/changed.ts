import type { InterviewsChangedQuery } from './graphql/public.generated';
import { interviewCompanyPath, interviewPlanPath } from './paths';

/*
 * When each company's and each plan's content last changed, as the API says: the sitemap's dates, and those of the
 * lists agents read. Never the day of a release: a page whose content stayed the same keeps its day. Pure.
 */

/** The time of the last change (ISO) by the page's path; a page the API gave no time for is not in it. */
export type InterviewsChanged = Readonly<Record<string, string>>;

/** An ISO time as it is written; null for anything that is not one. */
export const changeTimeOf = (value: string | null | undefined): string | null =>
  value && /^\d{4}-\d{2}-\d{2}/.test(value) && !Number.isNaN(Date.parse(value)) ? value : null;

/** The answer as a list of times by path. */
export function interviewsChangedOf(answer: InterviewsChangedQuery['interviewsHome'] | null): InterviewsChanged {
  const changed: Record<string, string> = {};
  for (const card of answer?.companies ?? []) {
    const { slug } = card.company;
    const company = changeTimeOf(card.changedAt);
    if (company) changed[interviewCompanyPath(slug)] = company;
    for (const plan of card.plans) {
      const at = changeTimeOf(plan.changedAt);
      if (at) changed[interviewPlanPath(slug, plan.slug)] = at;
    }
  }
  return changed;
}

/** The newest of all: when the list of companies last changed; null when no time is known. */
export const newestChangeOf = (changed: InterviewsChanged): string | null =>
  Object.values(changed).reduce<string | null>(
    (newest, at) => (!newest || Date.parse(at) > Date.parse(newest) ? at : newest),
    null,
  );

/** The day of a page's last change, "2026-12-23"; null when the API does not say. */
export const changedDayOf = (changed: InterviewsChanged, path: string): string | null =>
  changed[path]?.slice(0, 10) ?? null;
