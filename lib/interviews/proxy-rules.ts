import { interviewsGateOf } from './interviews-gate';
import { interviewsMarkdownRouteOf, isInterviewsPath } from './paths';
import { ALL, rule, type Section } from '@/lib/proxy/rules';

/** What an Interviews page tells search engines while Interviews is open only to some people. */
export const INTERVIEWS_NOINDEX = 'noindex, nofollow';

/** Interviews' addresses, its logos, pictures and Markdown copies included. */
export const interviewsSection: Section = {
  name: 'interviews',
  claims: ({ pathname }) => isInterviewsPath(pathname),
  rules: [
    // Interviews is open only to the people the API names, until it is open to everyone: every address of it is a real
    // 404, never kept by a shared cache, to anyone it is not open to. It fails closed. Open to the signed-in person
    // alone, the page is not indexed. A Markdown copy, at its page's address with `.md`, is then answered by its route
    // handler, which follows the page's state (moved, gone, missing) and is never indexed.
    rule({
      name: 'who Interviews is open to, and its Markdown copies',
      methods: ALL,
      match: ({ pathname }) => (isInterviewsPath(pathname) ? { markdown: interviewsMarkdownRouteOf(pathname) } : null),
      async ask(_target, request) {
        const gate = await interviewsGateOf(request, Date.now());
        if (gate === 'closed') return { kind: 'missing' };
        return { kind: 'page', headers: gate === 'person' ? { 'X-Robots-Tag': INTERVIEWS_NOINDEX } : {} };
      },
      after: ({ markdown }) => (markdown ? { kind: 'show', path: markdown, cache: 'route' } : { kind: 'page' }),
    }),
  ],
};
