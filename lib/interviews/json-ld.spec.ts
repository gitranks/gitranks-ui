import { describe, expect, it, vi } from 'vitest';

import { interviewsHome, northwindPage } from './__fixtures__/companies';
import { northwindSeniorPlan } from './__fixtures__/plans';
import { interviewCompanyJsonLd, interviewPlanJsonLd, interviewsHomeJsonLd } from './json-ld';

type Payload = Record<string, unknown> & { itemListElement?: Record<string, unknown>[] };
const SITE = 'https://example.test';
const byType = (payloads: object[], type: string) =>
  (payloads as Payload[]).find((one) => one['@type'] === type) as Payload;

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_URI = 'https://example.test';
});

describe("Interviews' structured data", () => {
  it('lists every company on the home, and says nothing with none', () => {
    const [list] = interviewsHomeJsonLd(interviewsHome) as Payload[];
    expect(list['@type']).toBe('ItemList');
    expect(list.numberOfItems).toBe(2);
    expect(list.itemListElement?.map((one) => one.url)).toEqual([
      `${SITE}/interviews/northwind`,
      `${SITE}/interviews/tallgrass`,
    ]);
    expect(interviewsHomeJsonLd({ companies: [] })).toEqual([]);
  });

  it('says where a company stands, what it is and when it changed, and its plans', () => {
    const payloads = interviewCompanyJsonLd({ ...northwindPage, changedAt: '2026-12-20T08:00:00.000Z' });
    expect(byType(payloads, 'BreadcrumbList').itemListElement?.map((one) => one.item)).toEqual([
      `${SITE}/interviews`,
      `${SITE}/interviews/northwind`,
    ]);
    const article = byType(payloads, 'Article');
    expect(article.headline).toBe('Northwind interview process');
    expect(article.dateModified).toBe('2026-12-20T08:00:00.000Z');
    expect(article.about).toEqual({ '@type': 'Organization', name: 'Northwind' });
    expect(byType(payloads, 'ItemList').numberOfItems).toBe(7);
  });

  it("says a plan's rounds in order with what each checks, and the sources it is written from", () => {
    const payloads = interviewPlanJsonLd(northwindSeniorPlan);
    expect(byType(payloads, 'BreadcrumbList').itemListElement?.map((one) => one.name)).toEqual([
      'Interviews',
      'Northwind interview process',
      'Northwind senior software engineer interview',
    ]);
    const article = byType(payloads, 'Article');
    // With no time of a change it says no day at all, and never a day of publishing we do not know.
    expect(article).not.toHaveProperty('dateModified');
    expect(article).not.toHaveProperty('datePublished');
    expect(article.citation).toEqual([...new Set(northwindSeniorPlan.sources.map((source) => source.url))]);
    // A source whose own address is left out (its site's front page stands there, or nothing) is not cited.
    const [source] = northwindSeniorPlan.sources;
    const left = interviewPlanJsonLd({
      ...northwindSeniorPlan,
      sources: [source, { ...source, url: 'https://example.com/' }, { ...source, url: '' }],
    });
    expect(byType(left, 'Article').citation).toEqual([source.url]);
    const rounds = byType(payloads, 'ItemList');
    expect(rounds.itemListElement?.map((one) => [one.position, one.name, one.description])).toEqual(
      northwindSeniorPlan.rounds.map((round, at) => [at + 1, round.title, round.checks]),
    );
  });

  it('holds no review, no rating, no job offer and no questions with answers', () => {
    const all = JSON.stringify([
      interviewsHomeJsonLd(interviewsHome),
      interviewCompanyJsonLd(northwindPage),
      interviewPlanJsonLd(northwindSeniorPlan),
    ]);
    expect(all).not.toMatch(/Review|Rating|JobPosting|FAQPage|"Question"|"Answer"/);
  });
});
