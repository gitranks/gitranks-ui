import type { Metadata } from 'next';

import type { BuildSharedRowFieldsFragment } from './graphql/doors.generated';
import type { BuildProjectPageFieldsFragment } from './graphql/projects.generated';
import type { BuildStepPageFieldsFragment } from './graphql/step.generated';
import { buildProjectMarkdownPath, buildProjectPath, buildStepPath } from './paths';
import { buildShareUrlOf } from './project-share';
import { personCardUrlOf, personPreviewOf, projectCardUrlOf, stepCardUrlOf } from './share-card';
import { stepDescriptionOf } from './step-page';
import { SOCIAL_CARD_SIZE } from '@/badge/v3/links';
import { pageMetadata } from '@/lib/seo/page-metadata';
import { absoluteUrl } from '@/lib/seo/site';

/** A preview's picture, its words and the title and description posted with it. */
type BuildPreview = { picture: string; alt: string; title?: string; description?: string };

/** A page's metadata with its share picture in the link preview, at 1200 by 630. */
export function withBuildPreview(metadata: Metadata, { picture, alt, title, description }: BuildPreview): Metadata {
  const images = [{ url: absoluteUrl(picture), ...SOCIAL_CARD_SIZE, alt }];
  const words = { ...(title ? { title } : {}), ...(description ? { description } : {}) };
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, ...words, images },
    twitter: { ...metadata.twitter, ...words, card: 'summary_large_image', images },
  };
}

/** What a project's metadata reads. */
type MetadataProject = Pick<
  BuildProjectPageFieldsFragment,
  'slug' | 'name' | 'line' | 'thing' | 'baseSteps' | 'minutes' | 'languages'
>;

/**
 * A project's page for search engines and link previews: its name, its line, its own address, and its picture. Shared
 * as a person's build (`?by=<login>`, with the Built row of their public Skills page for the project), the preview is
 * that build's: "octocat built an MCP server", and that link is its own canonical and `og:url`, since some networks
 * read the preview of the canonical page instead of the link's. It is kept out of search, so the project's page stays
 * the one indexed. The project's own names its Markdown copy as an alternate.
 */
export function buildProjectMetadata(
  project: MetadataProject,
  person: { login: string; row: BuildSharedRowFieldsFragment } | null = null,
): Metadata {
  const metadata = pageMetadata({
    title: project.name,
    description: project.line,
    path: person ? buildShareUrlOf(project.slug, person.login) : buildProjectPath(project.slug),
  });
  if (person) {
    return withBuildPreview(
      { ...metadata, robots: { index: false, follow: true } },
      {
        picture: personCardUrlOf(project, person.login, person.row),
        alt: `${person.login} built ${person.row.thing || project.thing}`,
        ...personPreviewOf(project, person.login, person.row),
      },
    );
  }
  const withMarkdown: Metadata = {
    ...metadata,
    alternates: { ...metadata.alternates, types: { 'text/markdown': buildProjectMarkdownPath(project.slug) } },
  };
  return withBuildPreview(withMarkdown, {
    picture: projectCardUrlOf(project),
    alt: project.name,
    title: `${project.name} · GitRanks Build`,
  });
}

/** A step's page: its name and its project's, the first paragraph of what it does, its address and its picture. */
export function buildStepMetadata(page: BuildStepPageFieldsFragment): Metadata {
  const title = `${page.step.title} · ${page.project.name}`;
  return withBuildPreview(
    pageMetadata({
      title,
      description: stepDescriptionOf(page),
      path: buildStepPath(page.project.slug, page.step.slug),
    }),
    { picture: stepCardUrlOf(page), alt: title, title: `${title} · GitRanks Build` },
  );
}

/** An address that is no project's: never indexed. */
export const BUILD_PROJECT_MISSING_METADATA: Metadata = {
  title: 'Project not found',
  robots: { index: false, follow: false },
};
