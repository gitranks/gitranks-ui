import type { EntityFacts } from '@/badge/v3/facts';

type Copy = { title: string; text: string; open: string };

/** What the note says for an entity waiting on a read (see `showsReadNote`). */
export function awaitingReadCopy(facts: EntityFacts): Copy | null {
  switch (facts.kind) {
    case 'repo':
      return {
        title: 'GitRanks hasn’t read this repository’s star history yet',
        text: 'This badge draws from it. Refresh on the repository’s page reads it from GitHub once you sign in there; then come back: this page checks again.',
        open: 'Sign in on its page and press Refresh',
      };
    case 'user':
      return {
        title: 'GitRanks is still reading this developer from GitHub',
        text: 'Their badges fill in when it is done. Their page shows how it goes; this page checks again when you come back.',
        open: 'Open their page',
      };
    case 'org':
    case 'package':
      return null;
  }
}
