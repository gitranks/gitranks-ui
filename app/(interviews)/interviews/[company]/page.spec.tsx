import { isValidElement, type ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Interviews closed to everyone, as these cases were written for; a case that needs it open sets `interviewsParts.everyone`.
const interviewsParts = vi.hoisted(() => ({ everyone: false }));
vi.mock('@/lib/interviews/interviews-parts', () => ({
  get INTERVIEWS_OPEN_TO_EVERYONE() {
    return interviewsParts.everyone;
  },
}));

const { loadInterviewCompany, loadInterviewAddress, notFound, permanentRedirect } = vi.hoisted(() => ({
  loadInterviewCompany: vi.fn(),
  loadInterviewAddress: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
  permanentRedirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT ${path}`);
  }),
}));
vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({ notFound, permanentRedirect }));
vi.mock('@/lib/interviews/company.data', () => ({ loadInterviewCompany }));
vi.mock('@/lib/interviews/address.data', () => ({ loadInterviewAddress }));
vi.mock('@/components/interviews/company/company-live', () => ({ CompanyLive: () => null }));

const { default: InterviewCompanyPage, generateMetadata, generateStaticParams } = await import('./page');
const { CompanyLive } = await import('@/components/interviews/company/company-live');
const { northwindPage } = await import('@/lib/interviews/__fixtures__/companies');

const props = (company: string) =>
  ({ params: Promise.resolve({ company }) }) as unknown as PageProps<'/interviews/[company]'>;

beforeEach(() => {
  loadInterviewCompany.mockReset();
  loadInterviewAddress.mockReset();
});

describe("a company's page", () => {
  it('draws the cached company, asking nothing about its address', async () => {
    loadInterviewCompany.mockResolvedValue(northwindPage);
    const page = (await InterviewCompanyPage(props('northwind'))) as ReactElement;
    expect(isValidElement(page)).toBe(true);
    // The page's structured data, then the page.
    const [data, live] = (page.props as { children: ReactElement[] }).children;
    expect((data.props as { payloads: { '@type': string }[] }).payloads.map((one) => one['@type'])).toEqual([
      'BreadcrumbList',
      'Article',
      'ItemList',
    ]);
    expect(live.type).toBe(CompanyLive);
    expect(live.props).toEqual({ page: northwindPage });
    expect(loadInterviewCompany).toHaveBeenCalledWith('northwind');
    expect(loadInterviewAddress).not.toHaveBeenCalled();
  });

  it('sends a moved address to its new page', async () => {
    loadInterviewCompany.mockResolvedValue(null);
    loadInterviewAddress.mockResolvedValue({ state: 'moved', to: 'northwind-labs' });
    await expect(InterviewCompanyPage(props('northwind'))).rejects.toThrow('NEXT_REDIRECT /interviews/northwind-labs');
    expect(loadInterviewAddress).toHaveBeenCalledWith('northwind', null);
  });

  it.each([
    ['gone', { state: 'gone', to: null }],
    ['missing', { state: 'missing', to: null }],
    ['moved off the site', { state: 'moved', to: 'https://example.com' }],
    ['unknown, on a failed read', null],
  ])('answers the not-found page for an address %s', async (_name, address) => {
    loadInterviewCompany.mockResolvedValue(null);
    loadInterviewAddress.mockResolvedValue(address);
    await expect(InterviewCompanyPage(props('northwind'))).rejects.toThrow('NEXT_NOT_FOUND');
    expect(permanentRedirect).not.toHaveBeenCalled();
  });

  it('names the company in its metadata, never indexed while Interviews is not open to everyone', async () => {
    loadInterviewCompany.mockResolvedValueOnce(northwindPage);
    const live = await generateMetadata(props('northwind'));
    expect(live.title).toBe('Northwind interview process: rounds by role');
    expect(live.description).toBe(
      'Northwind interview process: the rounds for software engineer and 2 more jobs, and what each checks. Not an official Northwind page.',
    );
    expect(live.alternates?.canonical).toBe('/interviews/northwind');
    expect(live.robots).toEqual({ index: false, follow: false });
    loadInterviewCompany.mockResolvedValueOnce(null);
    const missing = await generateMetadata(props('nope'));
    expect(missing.title).toBe('Company not found');
    expect(missing.robots).toEqual({ index: false, follow: false });
  });

  it('lists one address no company can have when the site is built', async () => {
    expect(await generateStaticParams()).toEqual([{ company: '_' }]);
  });
});
