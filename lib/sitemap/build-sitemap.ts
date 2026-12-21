import type { MetadataRoute } from 'next';

import type { BuildProjectPageFieldsFragment } from '@/lib/build/graphql/projects.generated';
import {
  BUILD_HOME_PATH,
  BUILD_PROJECTS_PATH,
  buildProjectPath,
  buildStepPath,
  isBuildProjectSlug,
  isBuildStepSlug,
} from '@/lib/build/paths';
import { sitemapEntry } from '@/lib/sitemap/sitemap-url';

/** A live project as the sitemap lists it: its slug, and its steps (the base's, then each part's) once its page was read. */
export type BuildSitemapProject = {
  slug: string;
  base: Pick<BuildProjectPageFieldsFragment['base'][number], 'slug'>[] | null;
  parts?: { steps: Pick<BuildProjectPageFieldsFragment['base'][number], 'slug'>[] }[];
};

/**
 * GitRanks Build's pages for search engines: Home and Projects, then each live project, each step of its base and
 * each step of its parts. How Build works (its canonical address is Home), the tests and a person's own pages (My
 * builds, the start flow) are left out. A project whose page could not be read keeps its own address, without its
 * steps. A step listed twice is listed once.
 */
export function buildSitemapEntries(projects: readonly BuildSitemapProject[]): MetadataRoute.Sitemap {
  const seen = new Set<string>();
  const live = projects.filter((project) => {
    if (!isBuildProjectSlug(project.slug) || seen.has(project.slug)) return false;
    seen.add(project.slug);
    return true;
  });
  return [
    sitemapEntry(BUILD_HOME_PATH, { priority: 0.7 }),
    sitemapEntry(BUILD_PROJECTS_PATH, { priority: 0.7 }),
    ...live.flatMap((project) => {
      const steps = project.base ? [...project.base, ...(project.parts ?? []).flatMap((part) => part.steps)] : [];
      const slugs = [...new Set(steps.map((step) => step.slug))].filter(isBuildStepSlug);
      return [
        sitemapEntry(buildProjectPath(project.slug), { priority: 0.7 }),
        ...slugs.map((slug) => sitemapEntry(buildStepPath(project.slug, slug), { priority: 0.6 })),
      ];
    }),
  ];
}
