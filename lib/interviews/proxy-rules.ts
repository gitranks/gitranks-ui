import { interviewsGateOf } from './interviews-gate';
import { interviewsCopyRouteOf, isInterviewsPath } from './paths';
import { ALL, rule, type Section } from '@/lib/proxy/rules';

/** What an Interviews page tells search engines while Interviews is open only to some people. */
const INTERVIEWS_NOINDEX = 'noindex, nofollow';

/** Interviews' addresses, its logos, pictures and copies for agents included. */
export const interviewsSection: Section = {
  name: 'interviews',
  owns: ({ pathname }) => isInterviewsPath(pathname),
  rules: [
    // Interviews is open only to the people the API names, until it is open to everyone: every address of it is a real
    // 404, never kept by a shared cache, to anyone it is not open to. It fails closed. Open to the signed-in person
    // alone, the page is not indexed. A copy for agents, at its page's address with `.md` (the list also with `.json`), is then
    // answered by its route handler, which follows the page's state (moved, gone, missing) and is never indexed.
    rule({
      name: 'who Interviews is open to, and its copies for agents',
      methods: ALL,
      match: ({ pathname }) => (isInterviewsPath(pathname) ? { copy: interviewsCopyRouteOf(pathname) } : null),
      async ask(_target, request) {
        const gate = await interviewsGateOf(request, Date.now());
        if (gate === 'closed') return { kind: 'missing' };
        return { kind: 'page', headers: gate === 'person' ? { 'X-Robots-Tag': INTERVIEWS_NOINDEX } : {} };
      },
      after: ({ copy }) => (copy ? { kind: 'show', path: copy, cache: 'route' } : { kind: 'page' }),
    }),
  ],
};
