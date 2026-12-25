import { changeTimeOf } from './changed';
import type { InterviewCompanyPageFieldsFragment, InterviewsHomeFieldsFragment } from './graphql/public.generated';
import { INTERVIEWS_HOME_PATH, interviewCompanyPath, interviewPlanPath } from './paths';
import type { InterviewPlanPage } from './plan-page';
import { companyDescriptionOf, companyInterviewWordsOf, planDescriptionOf, planInterviewWordsOf } from './seo-words';
import { companyCardUrlOf, planCardUrlOf } from './share-card';
import { ORGANIZATION_ID } from '@/lib/seo/json-ld';
import { absoluteUrl } from '@/lib/seo/site';

/*
 * The structured data of Interviews home, a company and a plan: where the page stands, what it is, the day its content
 * last changed, the sources it is written from, and the list it holds. Nothing the page does not hold: no review, no
 * rating, no job offer, no questions and answers. Written by GitRanks, about the company, never by it. Pure.
 */

const CONTEXT = 'https://schema.org';

type Step = { name: string; path: string };

/** Where the page stands: Interviews, then the steps to it. */
const breadcrumbsOf = (steps: readonly Step[]) => ({
  '@context': CONTEXT,
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Interviews', path: INTERVIEWS_HOME_PATH }, ...steps].map(({ name, path }, at) => ({
    '@type': 'ListItem',
    position: at + 1,
    name,
    item: absoluteUrl(path),
  })),
});

/** A list the page holds, in its order: links to other pages, or parts of this one with what each is. */
const listOf = (
  name: string,
  path: string,
  items: readonly { name: string; path?: string; description?: string | null }[],
) => ({
  '@context': CONTEXT,
  '@type': 'ItemList',
  name,
  url: absoluteUrl(path),
  numberOfItems: items.length,
  itemListElement: items.map((item, at) => ({
    '@type': 'ListItem',
    position: at + 1,
    name: item.name,
    ...(item.path ? { url: absoluteUrl(item.path) } : {}),
    ...(item.description?.trim() ? { description: item.description.trim() } : {}),
  })),
});

/**
 * A source's own page. The research leaves some addresses out and gives the site's front page in their place, which is
 * where the source is, not what is cited, or nothing when the site allows no link.
 */
function isPageOfItsOwn(address: string): boolean {
  if (!URL.canParse(address)) return false;
  const { pathname, search } = new URL(address);
  return pathname !== '/' || search !== '';
}

/** The article a page is. `modified`: when its content last changed; with none known, the page says no day. */
const articleOf = (page: {
  headline: string;
  description: string;
  path: string;
  picture: string;
  modified: string | null | undefined;
  company: string;
  sources: readonly { url: string }[];
}) => {
  const url = absoluteUrl(page.path);
  const modified = changeTimeOf(page.modified);
  const citation = [...new Set(page.sources.map((source) => source.url).filter(isPageOfItsOwn))];
  return {
    '@context': CONTEXT,
    '@type': 'Article',
    '@id': `${url}#article`,
    url,
    mainEntityOfPage: url,
    headline: page.headline,
    description: page.description,
    inLanguage: 'en',
    isAccessibleForFree: true,
    ...(modified ? { dateModified: modified } : {}),
    image: absoluteUrl(page.picture),
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    about: { '@type': 'Organization', name: page.company },
    ...(citation.length ? { citation } : {}),
  };
};

/** Interviews home: every company of its list; nothing with none. */
export function interviewsHomeJsonLd(home: Pick<InterviewsHomeFieldsFragment, 'companies'>): object[] {
  const companies = home.companies.filter((card) => card.plans.length > 0);
  if (!companies.length) return [];
  return [
    listOf(
      'Interview process by company',
      INTERVIEWS_HOME_PATH,
      companies.map(({ company }) => ({
        name: companyInterviewWordsOf(company),
        path: interviewCompanyPath(company.slug),
      })),
    ),
  ];
}

/** A company: where it stands, the article, and its plans. */
export function interviewCompanyJsonLd(page: InterviewCompanyPageFieldsFragment): object[] {
  const path = interviewCompanyPath(page.company.slug);
  const headline = companyInterviewWordsOf(page.company);
  const plans = page.positions.flatMap((one) => one.plans);
  return [
    breadcrumbsOf([{ name: headline, path }]),
    articleOf({
      headline,
      description: companyDescriptionOf(page),
      path,
      picture: companyCardUrlOf(page),
      modified: page.changedAt,
      company: page.company.name,
      sources: page.sources,
    }),
    ...(plans.length
      ? [
          listOf(
            headline,
            path,
            plans.map((plan) => ({
              name: planInterviewWordsOf(plan),
              path: interviewPlanPath(plan.company.slug, plan.slug),
            })),
          ),
        ]
      : []),
  ];
}

/** A plan: where it stands, the article, and its rounds in order with what each checks. */
export function interviewPlanJsonLd(plan: InterviewPlanPage): object[] {
  const path = interviewPlanPath(plan.company.slug, plan.slug);
  const headline = planInterviewWordsOf(plan);
  return [
    breadcrumbsOf([
      { name: companyInterviewWordsOf(plan.company), path: interviewCompanyPath(plan.company.slug) },
      { name: headline, path },
    ]),
    articleOf({
      headline,
      description: planDescriptionOf(plan),
      path,
      picture: planCardUrlOf(plan),
      modified: plan.changedAt,
      company: plan.company.name,
      sources: plan.sources,
    }),
    ...(plan.rounds.length
      ? [
          listOf(
            `${headline}: the rounds`,
            path,
            plan.rounds.map((round) => ({ name: round.title, description: round.checks })),
          ),
        ]
      : []),
  ];
}
