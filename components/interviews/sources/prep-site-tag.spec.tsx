// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SourceList } from './source-list';
import { CompanyView } from '@/components/interviews/company/company-view';
import { northwindPage, northwindSources } from '@/lib/interviews/__fixtures__/companies';
import type { InterviewSourceFieldsFragment } from '@/lib/interviews/graphql/public.generated';
import { PREP_SITE_NOTE } from '@/lib/interviews/sources';

const sourceOf = (id: string, prepSite?: boolean | null): InterviewSourceFieldsFragment => {
  const source = northwindSources.find((one) => one.id === id);
  if (!source) throw new Error(id);
  return { ...source, prepSite };
};

/** Whether the pointer can hover: a mouse, or a finger. */
let hovers = true;
let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  hovers = true;
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: hovers,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

const render = (sources: InterviewSourceFieldsFragment[]) =>
  act(async () => root.render(<SourceList sources={sources} company="Northwind" />));
const tag = () => container.querySelector<HTMLButtonElement>('button[data-prep-site]');

describe('the tag of a prep site', () => {
  it("stands after the site's name, described by its one sentence before it is opened", async () => {
    await render([sourceOf('r1', true)]);
    expect(tag()?.textContent).toBe('Prep site');
    expect(tag()?.closest('[data-source]')?.textContent).toMatch(
      /forum\.example Prep site.* · A candidate's report · /,
    );
    const description = document.getElementById(tag()?.getAttribute('aria-describedby') ?? '');
    expect(description?.textContent).toBe(
      'This site sells interview preparation, so the reports it publishes may be chosen or edited to promote it.',
    );
    expect(description?.hidden).toBe(true);
    expect(document.querySelector('[data-slot="tooltip-content"]')).toBeNull();
  });

  it('opens its sentence on keyboard focus where the pointer hovers', async () => {
    await render([sourceOf('r1', true)]);
    await act(async () => tag()?.focus());
    expect(document.activeElement).toBe(tag());
    expect(document.querySelector('[data-slot="tooltip-content"]')?.textContent).toContain(PREP_SITE_NOTE);
  });

  it('opens its sentence on a tap where it does not', async () => {
    hovers = false;
    await render([sourceOf('r1', true)]);
    await act(async () => tag()?.click());
    expect(document.querySelector('[data-slot="popover-content"]')?.textContent).toBe(PREP_SITE_NOTE);
  });

  it('is drawn only on a real true: a false, a null and a missing value draw the same row as before', () => {
    const rowOf = (prepSite?: boolean | null) =>
      renderToStaticMarkup(<SourceList sources={[sourceOf('r1', prepSite)]} company="Northwind" />);
    expect(rowOf(true)).toContain('data-prep-site');
    expect(rowOf(undefined)).not.toContain('data-prep-site');
    expect(rowOf(null)).toBe(rowOf(undefined));
    expect(rowOf(false)).toBe(rowOf(undefined));
  });

  it("is never on the company's own pages, in the list of sources or in their own section", () => {
    const tagged = (source: InterviewSourceFieldsFragment) => ({ ...source, prepSite: true });
    const html = renderToStaticMarkup(
      <CompanyView page={{ ...northwindPage, official: northwindPage.official.map(tagged) }} mine={[]} />,
    );
    expect(html).toContain('data-company-section="official"');
    expect(html).not.toContain('data-prep-site');
    expect(renderToStaticMarkup(<SourceList sources={[sourceOf('o1', true)]} company="Northwind" />)).not.toContain(
      'data-prep-site',
    );
  });
});
