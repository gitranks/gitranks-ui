import { describe, expect, it, vi } from 'vitest';

import { interviewsHome } from './__fixtures__/companies';
import { interviewsIndexOf, interviewsIndexResponse } from './index-json';

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_URI = 'https://example.test';
});

describe('the list of every company and plan, as JSON', () => {
  it('gives each its page, its Markdown copy and the day it last changed', () => {
    const index = interviewsIndexOf(interviewsHome, {
      '/interviews/northwind': '2026-12-20T08:00:00.000Z',
      '/interviews/northwind/senior-software-engineer': '2026-12-21T09:30:00.000Z',
    });
    expect(index.changed).toBe('2026-12-21');
    expect(index.markdown).toBe('https://example.test/interviews.md');
    const [northwind, tallgrass] = index.companies;
    expect(northwind).toMatchObject({
      name: 'Northwind',
      page: 'https://example.test/interviews/northwind',
      markdown: 'https://example.test/interviews/northwind.md',
      changed: '2026-12-20',
    });
    expect(northwind.plans.find((plan) => plan.slug === 'senior-software-engineer')).toMatchObject({
      name: 'Senior software engineer',
      position: 'Software engineer',
      levels: ['senior'],
      rounds: 5,
      page: 'https://example.test/interviews/northwind/senior-software-engineer',
      markdown: 'https://example.test/interviews/northwind/senior-software-engineer.md',
      changed: '2026-12-21',
    });
    expect(tallgrass.changed).toBeNull();
  });

  it('answers 503, kept by no one, when no company could be read', async () => {
    const down = async (): Promise<never> => {
      throw new Error('down');
    };
    const response = await interviewsIndexResponse(down, down);
    expect(response.status).toBe(503);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
  });
});
