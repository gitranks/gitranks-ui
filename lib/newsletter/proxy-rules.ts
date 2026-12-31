import { newsletterAudience } from '@/lib/env.public';
import { ALL, rule, type Section } from '@/lib/proxy/rules';

/**
 * The weekly email's page and its routes, with everything under them, in any spelling the router reads as them. A path
 * that does not decode is no address of theirs.
 */
function isNewsletterPath(pathname: string): boolean {
  try {
    return /^\/+(?:api\/+)?newsletter(?:[/\\.]|$)/i.test(decodeURIComponent(pathname));
  } catch {
    return false;
  }
}

/**
 * The weekly email's addresses. While it is not offered each answers as an address the site does not have. The page
 * cannot say so itself: made by the build, its not-found is an answer that shared caches may keep for a year, over the
 * page that is there once the email is offered.
 */
export const newsletterSection: Section = {
  name: 'newsletter',
  owns: ({ pathname }) => isNewsletterPath(pathname),
  rules: [
    rule({
      name: 'every address while the weekly email is not offered',
      methods: ALL,
      match: () => (newsletterAudience() === 'off' ? { invalid: { kind: 'missing' } } : null),
    }),
  ],
};
