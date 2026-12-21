import { buildProjectMarkdownRouteOf } from './paths';
import { markdownCopy, type Section } from '@/lib/proxy/rules';

/** A Build project's Markdown copy; Build's pages answer for themselves. */
export const buildSection: Section = {
  name: 'build',
  claims: ({ pathname }) => buildProjectMarkdownRouteOf(pathname) !== null,
  rules: [
    // Its route handler answers 404 for an address that is no live project, as the page does.
    markdownCopy("a project's Markdown copy", ({ pathname }) => buildProjectMarkdownRouteOf(pathname)),
  ],
};
