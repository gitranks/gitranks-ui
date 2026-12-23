import { changedDayOf, type InterviewsChanged, newestChangeOf } from './changed';
import type { InterviewsHomeFieldsFragment } from './graphql/public.generated';
import {
  INTERVIEWS_ABOUT_PATH,
  INTERVIEWS_HOME_MARKDOWN_PATH,
  INTERVIEWS_HOME_PATH,
  interviewCompanyMarkdownPath,
  interviewCompanyPath,
  interviewPlanMarkdownPath,
  interviewPlanPath,
} from './paths';
import { homeTitleOf } from './seo-words';
import { interviewMarkdownHeadersOf } from './share';
import { absoluteUrl } from '@/lib/seo/site';

/*
 * The list of every company and plan as JSON (`/interviews.json`), for agents: each with its page, its Markdown copy
 * and the day its content last changed. The home's Markdown copy is the same list to read. Nothing of a person. Pure.
 */

/** The list, in the home's order. `changed`: a day, or null when it is not known. */
export function interviewsIndexOf(home: Pick<InterviewsHomeFieldsFragment, 'companies'>, changed: InterviewsChanged) {
  const companies = home.companies.filter((card) => card.company?.slug && card.plans.length > 0);
  return {
    name: homeTitleOf(home),
    about:
      'The rounds of each interview, what each round checks, and lessons to prepare. Built from public sources; each fact says who states it. Not official pages of the companies.',
    page: absoluteUrl(INTERVIEWS_HOME_PATH),
    markdown: absoluteUrl(INTERVIEWS_HOME_MARKDOWN_PATH),
    howItWorks: absoluteUrl(INTERVIEWS_ABOUT_PATH),
    changed: newestChangeOf(changed)?.slice(0, 10) ?? null,
    companies: companies.map((card) => ({
      slug: card.company.slug,
      name: card.company.name,
      otherNames: card.otherNames,
      page: absoluteUrl(interviewCompanyPath(card.company.slug)),
      markdown: absoluteUrl(interviewCompanyMarkdownPath(card.company.slug)),
      changed: changedDayOf(changed, interviewCompanyPath(card.company.slug)),
      plans: card.plans.map((plan) => ({
        slug: plan.slug,
        name: plan.name,
        position: plan.position.name,
        levels: plan.levels,
        levelNames: plan.levelNames,
        rounds: plan.roundCount,
        lessons: plan.lessons,
        page: absoluteUrl(interviewPlanPath(plan.company.slug, plan.slug)),
        markdown: absoluteUrl(interviewPlanMarkdownPath(plan.company.slug, plan.slug)),
        changed: changedDayOf(changed, interviewPlanPath(plan.company.slug, plan.slug)),
      })),
    })),
  };
}

/** The list's answer, kept as the Markdown copies are; a list that cannot be read now is asked again in a minute. */
export async function interviewsIndexResponse(
  home: () => Promise<Pick<InterviewsHomeFieldsFragment, 'companies'>>,
  changed: () => Promise<InterviewsChanged>,
): Promise<Response> {
  const [read, days] = await Promise.all([
    home().catch(() => ({ companies: [] })),
    changed().catch((): InterviewsChanged => ({})),
  ]);
  const index = interviewsIndexOf(read, days);
  if (!index.companies.length) {
    return new Response('{"error":"The list could not be read. Try again in a minute."}\n', {
      status: 503,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'private, no-store',
        'Retry-After': '60',
      },
    });
  }
  return new Response(`${JSON.stringify(index)}\n`, {
    headers: {
      ...interviewMarkdownHeadersOf(),
      'Content-Type': 'application/json; charset=utf-8',
      Link: `<${INTERVIEWS_HOME_PATH}>; rel="canonical"`,
    },
  });
}
