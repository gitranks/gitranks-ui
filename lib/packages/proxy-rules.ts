import { packageMarkdownRewriteOf } from './package-paths';
import { markdownCopy, type Section } from '@/lib/proxy/rules';

/** A package's facts in Markdown; a package's page answers for itself. */
export const packagesSection: Section = {
  name: 'packages',
  claims: ({ pathname }) => packageMarkdownRewriteOf(pathname) !== null,
  rules: [markdownCopy("a package's facts in Markdown", ({ pathname }) => packageMarkdownRewriteOf(pathname))],
};
